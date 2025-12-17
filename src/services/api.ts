import { invoke } from '@tauri-apps/api/core';
import type {
  User,
  Venda,
  Produto,
  Caixa,
  ApiResponse,
  PaginatedResponse,
} from '@/types';

// Generic invoke wrapper with error handling
async function invokeCommand<T>(
  command: string,
  args?: Record<string, unknown>
): Promise<ApiResponse<T>> {
  try {
    const response = await invoke<ApiResponse<T>>(command, args);
    return response;
  } catch (error) {
    console.error(`Command ${command} failed:`, error);
    return {
      success: false,
      error: {
        code: 'INVOKE_ERROR',
        message: error instanceof Error ? error.message : String(error),
      },
    };
  }
}

// Auth API
export const authApi = {
  login: (login: string, senha: string) =>
    invokeCommand<{ user: User; token: string }>('login', { login, senha }),

  logout: () => invokeCommand<void>('logout'),

  getCurrentUser: () => invokeCommand<User>('get_current_user'),

  changePassword: (senhaAtual: string, novaSenha: string) =>
    invokeCommand<void>('change_password', { senhaAtual, novaSenha }),
};

// Vendas API
export const vendasApi = {
  criar: (vendedorId: string, caixaId: string, input: { clienteId?: string; items: Array<{ produtoId: string; quantidade: number; valorUnitario: number; desconto?: number }> }) =>
    invokeCommand<Venda>('criar_venda', {
      vendedorId,
      caixaId,
      input: {
        cliente_id: input.clienteId,
        items: input.items.map(i => ({
          produto_id: i.produtoId,
          quantidade: i.quantidade,
          valor_unitario: i.valorUnitario,
          desconto: i.desconto,
        })),
      },
    }),

  finalizar: (vendaId: string, pagamentos: Array<{ forma: string; valor: number; parcelas?: number; bandeira?: string; nsu?: string; autorizacao?: string }>, desconto?: number, acrescimo?: number) =>
    invokeCommand<Venda>('finalizar_venda', {
      input: {
        venda_id: vendaId,
        pagamentos: pagamentos.map(p => ({
          forma: p.forma,
          valor: p.valor,
          parcelas: p.parcelas,
          bandeira: p.bandeira,
          nsu: p.nsu,
          autorizacao: p.autorizacao,
        })),
        desconto,
        acrescimo,
      },
    }),

  cancelar: (vendaId: string, motivo: string) =>
    invokeCommand<void>('cancelar_venda', { vendaId, motivo }),

  buscar: (vendaId: string) =>
    invokeCommand<Venda>('buscar_venda', { vendaId }),

  listar: (filtro: {
    dataInicio?: string;
    dataFim?: string;
    status?: string;
    clienteId?: string;
    caixaId?: string;
    page?: number;
    pageSize?: number;
  }) =>
    invokeCommand<PaginatedResponse<Venda>>('listar_vendas', {
      filtro: {
        data_inicio: filtro.dataInicio,
        data_fim: filtro.dataFim,
        status: filtro.status,
        cliente_id: filtro.clienteId,
        caixa_id: filtro.caixaId,
        page: filtro.page,
        page_size: filtro.pageSize,
      },
    }),
};

// Produtos API
export const produtosApi = {
  buscar: (termo: string, limit?: number) =>
    invokeCommand<Produto[]>('buscar_produto', { termo, limit: limit ?? 20 }),

  listar: (page?: number, pageSize?: number) =>
    invokeCommand<PaginatedResponse<Produto>>('listar_produtos', {
      page: page ?? 1,
      pageSize: pageSize ?? 20,
    }),

  criar: (produto: Partial<Produto>) =>
    invokeCommand<Produto>('criar_produto', { input: produto }),

  atualizar: (id: string, produto: Partial<Produto>) =>
    invokeCommand<Produto>('atualizar_produto', { id, input: produto }),
};

// Caixa API
export const caixaApi = {
  abrir: (operadorId: string, numero: number, valorAbertura: number) =>
    invokeCommand<Caixa>('abrir_caixa', {
      operadorId,
      input: { numero, valor_abertura: valorAbertura },
    }),

  fechar: (operadorId: string, caixaId: string, valorFechamento: number) =>
    invokeCommand<Caixa>('fechar_caixa', {
      operadorId,
      input: { caixa_id: caixaId, valor_fechamento: valorFechamento },
    }),

  getAtual: (operadorId: string) =>
    invokeCommand<Caixa | null>('get_caixa_atual', { operadorId }),

  registrarSangria: (operadorId: string, caixaId: string, valor: number, descricao?: string) =>
    invokeCommand<unknown>('registrar_sangria', {
      operadorId,
      input: { caixa_id: caixaId, tipo: 'sangria', valor, descricao },
    }),

  registrarSuprimento: (operadorId: string, caixaId: string, valor: number, descricao?: string) =>
    invokeCommand<unknown>('registrar_suprimento', {
      operadorId,
      input: { caixa_id: caixaId, tipo: 'suprimento', valor, descricao },
    }),
};

// Abastecimento API
export const abastecimentoApi = {
  iniciar: (bombaId: number, bico: number) =>
    invokeCommand<unknown>('iniciar_abastecimento', { bombaId, bico }),

  finalizar: (abastecimentoId: string, litros: number, valorTotal: number) =>
    invokeCommand<unknown>('finalizar_abastecimento', {
      abastecimentoId,
      litros,
      valorTotal,
    }),

  getStatusBombas: () =>
    invokeCommand<unknown[]>('get_status_bombas'),
};

// Estoque API
export const estoqueApi = {
  getNivelTanques: () =>
    invokeCommand<unknown[]>('get_nivel_tanques'),

  registrarEntrada: (produtoId: string, quantidade: number, valorUnitario: number, notaFiscal?: string) =>
    invokeCommand<void>('registrar_entrada', {
      produtoId,
      quantidade,
      valorUnitario,
      notaFiscal,
    }),

  registrarSaida: (produtoId: string, quantidade: number, motivo: string) =>
    invokeCommand<void>('registrar_saida', { produtoId, quantidade, motivo }),
};

// Fiscal API
export const fiscalApi = {
  emitirNfce: (vendaId: string) =>
    invokeCommand<{ chave: string; protocolo: string }>('emitir_nfce', { vendaId }),

  cancelarNfce: (chave: string, motivo: string) =>
    invokeCommand<void>('cancelar_nfce', { chave, motivo }),

  consultarStatusSefaz: () =>
    invokeCommand<{ online: boolean; tempo_resposta?: number }>('consultar_status_sefaz'),

  imprimirDanfe: (chave: string) =>
    invokeCommand<void>('imprimir_danfe', { chave }),
};

// TEF API
export const tefApi = {
  iniciarTransacao: (valor: number, tipo: 'debito' | 'credito', parcelas?: number) =>
    invokeCommand<{ nsu: string; status: string }>('iniciar_transacao', {
      valor,
      tipo,
      parcelas,
    }),

  cancelarTransacao: (nsu: string) =>
    invokeCommand<void>('cancelar_transacao', { nsu }),

  consultarTransacao: (nsu: string) =>
    invokeCommand<unknown>('consultar_transacao', { nsu }),
};

// Hardware API
export const hardwareApi = {
  getStatus: () =>
    invokeCommand<{
      impressora: boolean;
      gaveta: boolean;
      pinPad: boolean;
    }>('get_hardware_status'),

  testarImpressora: () =>
    invokeCommand<boolean>('testar_impressora'),

  abrirGaveta: () =>
    invokeCommand<void>('abrir_gaveta'),
};

// Sync API
export const syncApi = {
  getStatus: () =>
    invokeCommand<{
      pendentes: number;
      ultimaSync: string | null;
      online: boolean;
    }>('get_sync_status'),

  syncPending: () =>
    invokeCommand<{ sincronizados: number }>('sync_pending_operations'),

  queueOperation: (tipo: string, entidade: string, dados: unknown) =>
    invokeCommand<void>('queue_sync_operation', { tipo, entidade, dados }),
};

// Config API
export const configApi = {
  get: () =>
    invokeCommand<Record<string, unknown>>('get_config'),

  update: (config: Record<string, unknown>) =>
    invokeCommand<void>('update_config', { config }),
};

// Dashboard API
export const dashboardApi = {
  getData: () =>
    invokeCommand<{
      vendasHoje: number;
      vendasMes: number;
      ticketMedio: number;
      litrosHoje: number;
    }>('get_dashboard_data'),

  getVendasHoje: () =>
    invokeCommand<Venda[]>('get_vendas_hoje'),
};

// Relatórios API
export const relatoriosApi = {
  gerarRelatorioVendas: (dataInicio: string, dataFim: string, formato: 'pdf' | 'excel') =>
    invokeCommand<{ arquivo: string }>('gerar_relatorio_vendas', {
      dataInicio,
      dataFim,
      formato,
    }),

  gerarLmc: (mes: number, ano: number) =>
    invokeCommand<{ arquivo: string }>('gerar_lmc', { mes, ano }),

  exportarXml: (dataInicio: string, dataFim: string) =>
    invokeCommand<{ arquivo: string }>('exportar_xml', { dataInicio, dataFim }),
};
