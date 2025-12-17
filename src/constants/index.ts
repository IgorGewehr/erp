// Application constants

export const APP_NAME = 'ERP Posto';
export const APP_VERSION = '0.1.0';

// Payment methods
export const FORMAS_PAGAMENTO = {
  dinheiro: 'Dinheiro',
  pix: 'PIX',
  debito: 'Débito',
  credito_vista: 'Crédito à Vista',
  credito_parcelado: 'Crédito Parcelado',
  voucher: 'Voucher',
  convenio: 'Convênio',
} as const;

// Fuel types
export const TIPOS_COMBUSTIVEL = {
  gasolina_comum: 'Gasolina Comum',
  gasolina_aditivada: 'Gasolina Aditivada',
  etanol: 'Etanol',
  diesel_s10: 'Diesel S10',
  diesel_s500: 'Diesel S500',
  gnv: 'GNV',
} as const;

// User roles
export const USER_ROLES = {
  admin: 'Administrador',
  gerente: 'Gerente',
  caixa: 'Caixa',
  frentista: 'Frentista',
  estoquista: 'Estoquista',
} as const;

// Keyboard shortcuts
export const SHORTCUTS = {
  F2: 'Nova Venda',
  F3: 'Buscar Produto',
  F4: 'Pagamento',
  F5: 'Cancelar Item',
  F6: 'Desconto',
  F7: 'Identificar Cliente',
  F8: 'Consultar Preço',
  F9: 'Cancelar Venda',
  F10: 'Fechar Caixa',
  F11: 'Vendas Pendentes',
  F12: 'Reimprimir',
} as const;

// Pagination defaults
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// Date formats
export const DATE_FORMATS = {
  display: 'dd/MM/yyyy',
  displayTime: 'dd/MM/yyyy HH:mm',
  api: 'yyyy-MM-dd',
  apiTime: "yyyy-MM-dd'T'HH:mm:ss",
} as const;
