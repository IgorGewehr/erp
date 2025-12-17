import { useEffect, useCallback } from 'react';
import { listen, UnlistenFn } from '@tauri-apps/api/event';
import { useAppStore } from '@/stores/useAppStore';

// Event payload types
interface VendaCriadaPayload {
  type: 'VendaCriada';
  payload: { venda_id: string };
}

interface VendaFinalizadaPayload {
  type: 'VendaFinalizada';
  payload: { venda_id: string; total: number };
}

interface VendaCanceladaPayload {
  type: 'VendaCancelada';
  payload: { venda_id: string };
}

interface CaixaAbertoPayload {
  type: 'CaixaAberto';
  payload: { caixa_id: string; numero: number };
}

interface CaixaFechadoPayload {
  type: 'CaixaFechado';
  payload: { caixa_id: string };
}

interface EstoqueBaixoPayload {
  type: 'EstoqueBaixo';
  payload: { produto_id: string; produto: string; atual: number; minimo: number };
}

interface TanqueBaixoPayload {
  type: 'TanqueBaixo';
  payload: { tanque: number; combustivel: string; percentual: number };
}

interface SyncConcluidaPayload {
  type: 'SyncConcluida';
  payload: { sincronizados: number };
}

interface SyncFalhouPayload {
  type: 'SyncFalhou';
  payload: { erro: string };
}

interface OnlineStatusPayload {
  type: 'OnlineStatusChanged';
  payload: { online: boolean };
}

interface NotificacaoPayload {
  type: 'Notificacao';
  payload: { titulo: string; mensagem: string; tipo: 'info' | 'success' | 'warning' | 'error' };
}

type AppEventPayload =
  | VendaCriadaPayload
  | VendaFinalizadaPayload
  | VendaCanceladaPayload
  | CaixaAbertoPayload
  | CaixaFechadoPayload
  | EstoqueBaixoPayload
  | TanqueBaixoPayload
  | SyncConcluidaPayload
  | SyncFalhouPayload
  | OnlineStatusPayload
  | NotificacaoPayload;

// Hook to listen to all Tauri events
export function useTauriEvents() {
  const {
    setOnline,
    setPendingSync,
    addNotification,
    setCaixaAtual,
  } = useAppStore();

  // Handle notifications
  const showNotification = useCallback(
    (titulo: string, mensagem: string, tipo: 'info' | 'success' | 'warning' | 'error') => {
      addNotification({ titulo, mensagem, tipo });

      // Also show browser notification if available
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(titulo, { body: mensagem });
      }
    },
    [addNotification]
  );

  useEffect(() => {
    const unlisteners: UnlistenFn[] = [];

    // Listen to all events
    const setupListeners = async () => {
      // Venda events
      unlisteners.push(
        await listen<VendaCriadaPayload>('venda:criada', (event) => {
          console.log('Venda criada:', event.payload);
        })
      );

      unlisteners.push(
        await listen<VendaFinalizadaPayload>('venda:finalizada', (event) => {
          showNotification(
            'Venda Finalizada',
            `Venda finalizada com sucesso! Total: R$ ${event.payload.payload.total.toFixed(2)}`,
            'success'
          );
        })
      );

      unlisteners.push(
        await listen<VendaCanceladaPayload>('venda:cancelada', (event) => {
          showNotification('Venda Cancelada', 'A venda foi cancelada', 'warning');
        })
      );

      // Caixa events
      unlisteners.push(
        await listen<CaixaAbertoPayload>('caixa:aberto', (event) => {
          showNotification(
            'Caixa Aberto',
            `Caixa ${event.payload.payload.numero} foi aberto`,
            'success'
          );
        })
      );

      unlisteners.push(
        await listen<CaixaFechadoPayload>('caixa:fechado', (event) => {
          setCaixaAtual(null);
          showNotification('Caixa Fechado', 'O caixa foi fechado', 'info');
        })
      );

      // Stock alerts
      unlisteners.push(
        await listen<EstoqueBaixoPayload>('estoque:baixo', (event) => {
          const { produto, atual, minimo } = event.payload.payload;
          showNotification(
            'Estoque Baixo',
            `${produto}: ${atual} unidades (mínimo: ${minimo})`,
            'warning'
          );
        })
      );

      unlisteners.push(
        await listen<TanqueBaixoPayload>('tanque:baixo', (event) => {
          const { tanque, combustivel, percentual } = event.payload.payload;
          showNotification(
            'Tanque Baixo',
            `Tanque ${tanque} (${combustivel}): ${percentual.toFixed(1)}%`,
            'warning'
          );
        })
      );

      // Sync events
      unlisteners.push(
        await listen<SyncConcluidaPayload>('sync:concluida', (event) => {
          setPendingSync(0);
          if (event.payload.payload.sincronizados > 0) {
            showNotification(
              'Sincronização Concluída',
              `${event.payload.payload.sincronizados} operação(ões) sincronizada(s)`,
              'success'
            );
          }
        })
      );

      unlisteners.push(
        await listen<SyncFalhouPayload>('sync:falhou', (event) => {
          showNotification(
            'Erro de Sincronização',
            event.payload.payload.erro,
            'error'
          );
        })
      );

      // Connection events
      unlisteners.push(
        await listen<OnlineStatusPayload>('connection:status', (event) => {
          setOnline(event.payload.payload.online);
          showNotification(
            event.payload.payload.online ? 'Conexão Restaurada' : 'Sem Conexão',
            event.payload.payload.online
              ? 'A conexão com o servidor foi restaurada'
              : 'Operando em modo offline',
            event.payload.payload.online ? 'success' : 'warning'
          );
        })
      );

      // Generic notifications from backend
      unlisteners.push(
        await listen<NotificacaoPayload>('app:notificacao', (event) => {
          const { titulo, mensagem, tipo } = event.payload.payload;
          showNotification(titulo, mensagem, tipo);
        })
      );

      // Hardware events
      unlisteners.push(
        await listen('hardware:impressora:conectada', () => {
          showNotification('Impressora', 'Impressora conectada', 'success');
        })
      );

      unlisteners.push(
        await listen('hardware:impressora:desconectada', () => {
          showNotification('Impressora', 'Impressora desconectada', 'warning');
        })
      );

      unlisteners.push(
        await listen('hardware:gaveta:aberta', () => {
          console.log('Gaveta aberta');
        })
      );

      // Fiscal events
      unlisteners.push(
        await listen<{ chave: string }>('fiscal:nfce:autorizada', (event) => {
          showNotification('NFC-e Autorizada', 'Nota fiscal emitida com sucesso', 'success');
        })
      );

      unlisteners.push(
        await listen<{ motivo: string }>('fiscal:nfce:rejeitada', (event) => {
          showNotification('NFC-e Rejeitada', event.payload.motivo, 'error');
        })
      );

      unlisteners.push(
        await listen('fiscal:sefaz:offline', () => {
          showNotification('SEFAZ Offline', 'O servidor da SEFAZ está indisponível', 'warning');
        })
      );

      // TEF events
      unlisteners.push(
        await listen<{ nsu: string; bandeira: string }>('tef:aprovada', (event) => {
          showNotification(
            'Pagamento Aprovado',
            `Transação ${event.payload.bandeira} aprovada`,
            'success'
          );
        })
      );

      unlisteners.push(
        await listen<{ nsu: string; motivo: string }>('tef:negada', (event) => {
          showNotification('Pagamento Negado', event.payload.motivo, 'error');
        })
      );
    };

    setupListeners();

    // Cleanup
    return () => {
      unlisteners.forEach((unlisten) => unlisten());
    };
  }, [setOnline, setPendingSync, showNotification, setCaixaAtual]);
}

// Hook to listen to a specific event
export function useEvent<T>(
  eventName: string,
  handler: (payload: T) => void
) {
  useEffect(() => {
    let unlisten: UnlistenFn | null = null;

    listen<T>(eventName, (event) => {
      handler(event.payload);
    }).then((fn) => {
      unlisten = fn;
    });

    return () => {
      if (unlisten) {
        unlisten();
      }
    };
  }, [eventName, handler]);
}
