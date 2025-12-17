import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Venda, ItemVenda, Pagamento, FormaPagamento, Cliente, ID } from '@/types';

interface VendaAtual {
  items: ItemVenda[];
  cliente: Cliente | null;
  subtotal: number;
  desconto: number;
  acrescimo: number;
  total: number;
  pagamentos: Pagamento[];
  totalPago: number;
  troco: number;
}

interface VendasState {
  vendaAtual: VendaAtual;
  vendasPendentes: Venda[];

  // Item actions
  addItem: (item: Omit<ItemVenda, 'valorTotal'>) => void;
  updateItem: (index: number, item: Partial<ItemVenda>) => void;
  removeItem: (index: number) => void;
  clearItems: () => void;

  // Desconto/Acréscimo
  setDesconto: (valor: number) => void;
  setAcrescimo: (valor: number) => void;

  // Cliente
  setCliente: (cliente: Cliente | null) => void;

  // Pagamento
  addPagamento: (pagamento: Pagamento) => void;
  removePagamento: (index: number) => void;
  clearPagamentos: () => void;

  // Venda
  finalizarVenda: () => Venda | null;
  cancelarVenda: () => void;
  salvarVendaPendente: () => void;
  carregarVendaPendente: (id: ID) => void;

  // Computed
  calcularTotais: () => void;
}

const initialVendaAtual: VendaAtual = {
  items: [],
  cliente: null,
  subtotal: 0,
  desconto: 0,
  acrescimo: 0,
  total: 0,
  pagamentos: [],
  totalPago: 0,
  troco: 0,
};

export const useVendasStore = create<VendasState>()(
  persist(
    (set, get) => ({
      vendaAtual: initialVendaAtual,
      vendasPendentes: [],

      addItem: (item) => set((state) => {
        const valorTotal = item.quantidade * item.valorUnitario - item.desconto;
        const newItem: ItemVenda = { ...item, valorTotal };
        const items = [...state.vendaAtual.items, newItem];
        const subtotal = items.reduce((acc, i) => acc + i.valorTotal, 0);
        const total = subtotal - state.vendaAtual.desconto + state.vendaAtual.acrescimo;

        return {
          vendaAtual: {
            ...state.vendaAtual,
            items,
            subtotal,
            total,
            troco: Math.max(0, state.vendaAtual.totalPago - total),
          }
        };
      }),

      updateItem: (index, updates) => set((state) => {
        const items = [...state.vendaAtual.items];
        const item = { ...items[index], ...updates };
        item.valorTotal = item.quantidade * item.valorUnitario - item.desconto;
        items[index] = item;

        const subtotal = items.reduce((acc, i) => acc + i.valorTotal, 0);
        const total = subtotal - state.vendaAtual.desconto + state.vendaAtual.acrescimo;

        return {
          vendaAtual: {
            ...state.vendaAtual,
            items,
            subtotal,
            total,
            troco: Math.max(0, state.vendaAtual.totalPago - total),
          }
        };
      }),

      removeItem: (index) => set((state) => {
        const items = state.vendaAtual.items.filter((_, i) => i !== index);
        const subtotal = items.reduce((acc, i) => acc + i.valorTotal, 0);
        const total = subtotal - state.vendaAtual.desconto + state.vendaAtual.acrescimo;

        return {
          vendaAtual: {
            ...state.vendaAtual,
            items,
            subtotal,
            total,
            troco: Math.max(0, state.vendaAtual.totalPago - total),
          }
        };
      }),

      clearItems: () => set((state) => ({
        vendaAtual: {
          ...state.vendaAtual,
          items: [],
          subtotal: 0,
          total: -state.vendaAtual.desconto + state.vendaAtual.acrescimo,
        }
      })),

      setDesconto: (desconto) => set((state) => {
        const total = state.vendaAtual.subtotal - desconto + state.vendaAtual.acrescimo;
        return {
          vendaAtual: {
            ...state.vendaAtual,
            desconto,
            total,
            troco: Math.max(0, state.vendaAtual.totalPago - total),
          }
        };
      }),

      setAcrescimo: (acrescimo) => set((state) => {
        const total = state.vendaAtual.subtotal - state.vendaAtual.desconto + acrescimo;
        return {
          vendaAtual: {
            ...state.vendaAtual,
            acrescimo,
            total,
            troco: Math.max(0, state.vendaAtual.totalPago - total),
          }
        };
      }),

      setCliente: (cliente) => set((state) => ({
        vendaAtual: { ...state.vendaAtual, cliente }
      })),

      addPagamento: (pagamento) => set((state) => {
        const pagamentos = [...state.vendaAtual.pagamentos, pagamento];
        const totalPago = pagamentos.reduce((acc, p) => acc + p.valor, 0);
        const troco = Math.max(0, totalPago - state.vendaAtual.total);

        return {
          vendaAtual: {
            ...state.vendaAtual,
            pagamentos,
            totalPago,
            troco,
          }
        };
      }),

      removePagamento: (index) => set((state) => {
        const pagamentos = state.vendaAtual.pagamentos.filter((_, i) => i !== index);
        const totalPago = pagamentos.reduce((acc, p) => acc + p.valor, 0);
        const troco = Math.max(0, totalPago - state.vendaAtual.total);

        return {
          vendaAtual: {
            ...state.vendaAtual,
            pagamentos,
            totalPago,
            troco,
          }
        };
      }),

      clearPagamentos: () => set((state) => ({
        vendaAtual: {
          ...state.vendaAtual,
          pagamentos: [],
          totalPago: 0,
          troco: 0,
        }
      })),

      finalizarVenda: () => {
        const state = get();
        const { vendaAtual } = state;

        if (vendaAtual.items.length === 0) return null;
        if (vendaAtual.totalPago < vendaAtual.total) return null;

        const venda: Venda = {
          id: crypto.randomUUID(),
          numero: Date.now(), // Temporário, será gerado pelo backend
          serie: '1',
          items: vendaAtual.items,
          subtotal: vendaAtual.subtotal,
          desconto: vendaAtual.desconto,
          acrescimo: vendaAtual.acrescimo,
          total: vendaAtual.total,
          pagamentos: vendaAtual.pagamentos,
          troco: vendaAtual.troco,
          cliente: vendaAtual.cliente ?? undefined,
          vendedor: '', // Será preenchido pelo contexto
          caixaId: '', // Será preenchido pelo contexto
          status: 'finalizada',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set({ vendaAtual: initialVendaAtual });

        return venda;
      },

      cancelarVenda: () => set({ vendaAtual: initialVendaAtual }),

      salvarVendaPendente: () => set((state) => {
        const { vendaAtual, vendasPendentes } = state;
        if (vendaAtual.items.length === 0) return state;

        const vendaPendente: Venda = {
          id: crypto.randomUUID(),
          numero: 0,
          serie: '1',
          items: vendaAtual.items,
          subtotal: vendaAtual.subtotal,
          desconto: vendaAtual.desconto,
          acrescimo: vendaAtual.acrescimo,
          total: vendaAtual.total,
          pagamentos: vendaAtual.pagamentos,
          troco: vendaAtual.troco,
          vendedor: '',
          caixaId: '',
          status: 'aberta',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        return {
          vendaAtual: initialVendaAtual,
          vendasPendentes: [...vendasPendentes, vendaPendente],
        };
      }),

      carregarVendaPendente: (id) => set((state) => {
        const venda = state.vendasPendentes.find((v) => v.id === id);
        if (!venda) return state;

        return {
          vendaAtual: {
            items: venda.items,
            cliente: venda.cliente ?? null,
            subtotal: venda.subtotal,
            desconto: venda.desconto,
            acrescimo: venda.acrescimo,
            total: venda.total,
            pagamentos: venda.pagamentos,
            totalPago: venda.pagamentos.reduce((acc, p) => acc + p.valor, 0),
            troco: venda.troco,
          },
          vendasPendentes: state.vendasPendentes.filter((v) => v.id !== id),
        };
      }),

      calcularTotais: () => set((state) => {
        const subtotal = state.vendaAtual.items.reduce((acc, i) => acc + i.valorTotal, 0);
        const total = subtotal - state.vendaAtual.desconto + state.vendaAtual.acrescimo;
        const totalPago = state.vendaAtual.pagamentos.reduce((acc, p) => acc + p.valor, 0);
        const troco = Math.max(0, totalPago - total);

        return {
          vendaAtual: {
            ...state.vendaAtual,
            subtotal,
            total,
            totalPago,
            troco,
          }
        };
      }),
    }),
    {
      name: 'erp-posto-vendas',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        vendasPendentes: state.vendasPendentes,
      }),
    }
  )
);
