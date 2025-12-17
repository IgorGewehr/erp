// ========================================
// ERP Posto - Type Definitions
// ========================================

// -------------------- Base Types --------------------
export type ID = string;
export type Timestamp = string; // ISO 8601

export interface BaseEntity {
  id: ID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// -------------------- Auth --------------------
export interface User extends BaseEntity {
  nome: string;
  email: string;
  cpf: string;
  role: UserRole;
  ativo: boolean;
  ultimoAcesso?: Timestamp;
}

export type UserRole = 'admin' | 'gerente' | 'caixa' | 'frentista' | 'estoquista';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// -------------------- Posto --------------------
export interface Posto extends BaseEntity {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual: string;
  endereco: Endereco;
  telefone: string;
  email: string;
  certificadoDigital?: CertificadoDigital;
}

export interface Endereco {
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
  ibge: string;
}

export interface CertificadoDigital {
  tipo: 'A1' | 'A3';
  validade: Timestamp;
  serial: string;
}

// -------------------- Produtos/Combustíveis --------------------
export interface Produto extends BaseEntity {
  codigo: string;
  descricao: string;
  tipo: TipoProduto;
  unidade: string;
  ncm: string;
  cest?: string;
  precoCompra: number;
  precoVenda: number;
  margemLucro: number;
  estoqueMinimo: number;
  estoqueAtual: number;
  ativo: boolean;
}

export type TipoProduto = 'combustivel' | 'lubrificante' | 'aditivo' | 'filtro' | 'outros';

export interface Combustivel extends Produto {
  tipo: 'combustivel';
  tipoCombustivel: TipoCombustivel;
  codigoANP: string;
  aliquotaICMS: number;
  aliquotaPIS: number;
  aliquotaCOFINS: number;
}

export type TipoCombustivel = 'gasolina_comum' | 'gasolina_aditivada' | 'etanol' | 'diesel_s10' | 'diesel_s500' | 'gnv';

// -------------------- Tanques --------------------
export interface Tanque extends BaseEntity {
  numero: number;
  combustivel: TipoCombustivel;
  capacidade: number;
  volumeAtual: number;
  volumeMinimo: number;
  status: TanqueStatus;
  ultimaMedicao: Timestamp;
}

export type TanqueStatus = 'operacional' | 'manutencao' | 'inativo';

// -------------------- Bombas --------------------
export interface Bomba extends BaseEntity {
  numero: number;
  tanqueId: ID;
  bicos: Bico[];
  status: BombaStatus;
  marca: string;
  modelo: string;
  numeroSerie: string;
}

export type BombaStatus = 'livre' | 'abastecendo' | 'manutencao' | 'offline';

export interface Bico {
  numero: number;
  combustivel: TipoCombustivel;
  encerrante: number;
  status: BicoStatus;
}

export type BicoStatus = 'ativo' | 'inativo' | 'bloqueado';

// -------------------- Abastecimento --------------------
export interface Abastecimento extends BaseEntity {
  bombaId: ID;
  bicoNumero: number;
  combustivel: TipoCombustivel;
  litros: number;
  valorUnitario: number;
  valorTotal: number;
  encerranteInicial: number;
  encerranteFinal: number;
  frentista?: ID;
  veiculo?: Veiculo;
  formaPagamento: FormaPagamento;
  status: AbastecimentoStatus;
}

export type AbastecimentoStatus = 'em_andamento' | 'finalizado' | 'cancelado';

export interface Veiculo {
  placa: string;
  modelo?: string;
  km?: number;
}

// -------------------- Vendas/Caixa --------------------
export interface Venda extends BaseEntity {
  numero: number;
  serie: string;
  items: ItemVenda[];
  subtotal: number;
  desconto: number;
  acrescimo: number;
  total: number;
  pagamentos: Pagamento[];
  troco: number;
  cliente?: Cliente;
  vendedor: ID;
  caixaId: ID;
  status: VendaStatus;
  notaFiscal?: NotaFiscal;
}

export type VendaStatus = 'aberta' | 'finalizada' | 'cancelada';

export interface ItemVenda {
  produtoId: ID;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  desconto: number;
  valorTotal: number;
  cfop: string;
  cst: string;
}

export type FormaPagamento = 'dinheiro' | 'pix' | 'debito' | 'credito_vista' | 'credito_parcelado' | 'voucher' | 'convenio';

export interface Pagamento {
  forma: FormaPagamento;
  valor: number;
  parcelas?: number;
  bandeira?: string;
  nsu?: string;
  autorizacao?: string;
}

// -------------------- Caixa --------------------
export interface Caixa extends BaseEntity {
  numero: number;
  operador: ID;
  dataAbertura: Timestamp;
  dataFechamento?: Timestamp;
  valorAbertura: number;
  valorFechamento?: number;
  status: CaixaStatus;
  movimentacoes: MovimentacaoCaixa[];
}

export type CaixaStatus = 'aberto' | 'fechado' | 'conferencia';

export interface MovimentacaoCaixa {
  tipo: 'entrada' | 'saida' | 'sangria' | 'suprimento';
  valor: number;
  descricao: string;
  dataHora: Timestamp;
  usuario: ID;
}

// -------------------- Clientes --------------------
export interface Cliente extends BaseEntity {
  tipo: 'pf' | 'pj';
  nome: string;
  documento: string; // CPF ou CNPJ
  inscricaoEstadual?: string;
  endereco?: Endereco;
  telefone?: string;
  email?: string;
  limiteCredito: number;
  saldoCredito: number;
  ativo: boolean;
}

// -------------------- Fornecedores --------------------
export interface Fornecedor extends BaseEntity {
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual?: string;
  endereco: Endereco;
  telefone: string;
  email: string;
  contato?: string;
  ativo: boolean;
}

// -------------------- Fiscal (NF-e, NFC-e, SAT) --------------------
export interface NotaFiscal extends BaseEntity {
  tipo: TipoDocumentoFiscal;
  numero: number;
  serie: string;
  chaveAcesso: string;
  dataEmissao: Timestamp;
  dataAutorizacao?: Timestamp;
  protocolo?: string;
  status: StatusNotaFiscal;
  xml?: string;
  danfe?: string;
  vendaId: ID;
}

export type TipoDocumentoFiscal = 'nfe' | 'nfce' | 'sat';

export type StatusNotaFiscal =
  | 'pendente'
  | 'autorizada'
  | 'cancelada'
  | 'denegada'
  | 'rejeitada'
  | 'contingencia';

// -------------------- TEF --------------------
export interface TransacaoTEF extends BaseEntity {
  tipo: TipoTransacaoTEF;
  valor: number;
  nsu: string;
  codigoAutorizacao: string;
  bandeira: string;
  adquirente: string;
  parcelas: number;
  status: StatusTEF;
  comprovante: string;
  vendaId?: ID;
}

export type TipoTransacaoTEF = 'debito' | 'credito_vista' | 'credito_parcelado' | 'pix' | 'voucher';

export type StatusTEF = 'aprovada' | 'negada' | 'cancelada' | 'pendente' | 'timeout';

// -------------------- Estoque --------------------
export interface MovimentacaoEstoque extends BaseEntity {
  produtoId: ID;
  tipo: TipoMovimentacaoEstoque;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
  documentoOrigem?: string;
  observacao?: string;
  usuario: ID;
}

export type TipoMovimentacaoEstoque = 'entrada' | 'saida' | 'ajuste' | 'transferencia' | 'perda';

// -------------------- LMC (Livro de Movimentação de Combustíveis) --------------------
export interface LMC extends BaseEntity {
  data: string; // YYYY-MM-DD
  tanqueId: ID;
  estoqueInicial: number;
  entradas: number;
  saidas: number;
  estoqueFinal: number;
  diferenca: number;
  observacoes?: string;
}

// -------------------- Sync & Offline --------------------
export interface SyncStatus {
  lastSync: Timestamp | null;
  pendingChanges: number;
  isOnline: boolean;
  isSyncing: boolean;
}

export interface PendingOperation {
  id: ID;
  type: 'create' | 'update' | 'delete';
  entity: string;
  data: unknown;
  timestamp: Timestamp;
  retries: number;
}

// -------------------- Hardware --------------------
export interface HardwareStatus {
  impressora: DeviceStatus;
  pinpad: DeviceStatus;
  sat?: DeviceStatus;
  balanca?: DeviceStatus;
  gaveta?: DeviceStatus;
}

export interface DeviceStatus {
  connected: boolean;
  name?: string;
  port?: string;
  lastCheck: Timestamp;
  error?: string;
}

// -------------------- Dashboard --------------------
export interface DashboardData {
  vendasHoje: number;
  vendasMes: number;
  ticketMedio: number;
  litrosVendidosHoje: Record<TipoCombustivel, number>;
  faturamentoSemanal: { dia: string; valor: number }[];
  estoqueTanques: { tanque: number; combustivel: TipoCombustivel; percentual: number }[];
  ultimasVendas: Venda[];
}

// -------------------- Configurações --------------------
export interface ConfiguracaoSistema {
  posto: Posto;
  fiscal: ConfiguracaoFiscal;
  tef: ConfiguracaoTEF;
  impressao: ConfiguracaoImpressao;
  backup: ConfiguracaoBackup;
}

export interface ConfiguracaoFiscal {
  ambiente: 'producao' | 'homologacao';
  regimeTributario: 1 | 2 | 3; // Simples, Lucro Presumido, Lucro Real
  serieNFe: string;
  serieNFCe: string;
  proximoNumeroNFe: number;
  proximoNumeroNFCe: number;
  csc?: string;
  idToken?: string;
}

export interface ConfiguracaoTEF {
  provedor: 'sitef' | 'paygo' | 'stone' | 'rede' | 'cielo';
  ipServidor?: string;
  porta?: number;
  codigoLoja?: string;
  codigoTerminal?: string;
}

export interface ConfiguracaoImpressao {
  modelo: 'termica_80mm' | 'termica_58mm' | 'matricial' | 'laser';
  porta: string;
  copias: number;
  imprimirComprovante: boolean;
}

export interface ConfiguracaoBackup {
  automatico: boolean;
  intervaloHoras: number;
  caminhoLocal: string;
  caminhoNuvem?: string;
  ultimoBackup?: Timestamp;
}

// -------------------- API Response Types --------------------
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// -------------------- Utility Types --------------------
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] };
