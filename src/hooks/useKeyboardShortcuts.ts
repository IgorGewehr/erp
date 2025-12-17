import { useEffect, useCallback } from 'react';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  handler: () => void;
  description?: string;
}

/**
 * Hook for managing keyboard shortcuts
 * Useful for POS operations like F2 for new sale, F4 for payment, etc.
 */
export function useKeyboardShortcuts(shortcuts: Shortcut[], enabled = true) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if typing in an input
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Allow function keys even in inputs
        if (!event.key.startsWith('F')) {
          return;
        }
      }

      for (const shortcut of shortcuts) {
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatch = !!shortcut.ctrl === (event.ctrlKey || event.metaKey);
        const altMatch = !!shortcut.alt === event.altKey;
        const shiftMatch = !!shortcut.shift === event.shiftKey;

        if (keyMatch && ctrlMatch && altMatch && shiftMatch) {
          event.preventDefault();
          shortcut.handler();
          return;
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Default POS shortcuts configuration
 */
export const posShortcuts = {
  novaVenda: { key: 'F2', description: 'Nova Venda' },
  buscarProduto: { key: 'F3', description: 'Buscar Produto' },
  pagamento: { key: 'F4', description: 'Pagamento' },
  cancelarItem: { key: 'F5', description: 'Cancelar Item' },
  desconto: { key: 'F6', description: 'Desconto' },
  cliente: { key: 'F7', description: 'Identificar Cliente' },
  consultarPreco: { key: 'F8', description: 'Consultar Preço' },
  cancelarVenda: { key: 'F9', description: 'Cancelar Venda' },
  fecharCaixa: { key: 'F10', description: 'Fechar Caixa' },
  vendaPendente: { key: 'F11', description: 'Vendas Pendentes' },
  reimprimirCupom: { key: 'F12', description: 'Reimprimir Cupom' },
};
