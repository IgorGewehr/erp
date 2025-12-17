//! Centralized error handling with thiserror
//!
//! Based on Tauri best practices: https://tauritutorials.com/blog/handling-errors-in-tauri

use serde::Serialize;
use thiserror::Error;

/// Application-wide error type
#[derive(Debug, Error)]
pub enum AppError {
    // Database errors
    #[error("Erro de banco de dados: {0}")]
    Database(#[from] rusqlite::Error),

    #[error("Erro de pool de conexões: {0}")]
    Pool(#[from] r2d2::Error),

    // Validation errors
    #[error("Erro de validação: {0}")]
    Validation(String),

    #[error("Campo obrigatório: {0}")]
    RequiredField(String),

    #[error("Valor inválido para {field}: {message}")]
    InvalidValue { field: String, message: String },

    // Business logic errors
    #[error("Caixa não está aberto")]
    CaixaFechado,

    #[error("Saldo insuficiente. Necessário: R$ {required:.2}, Disponível: R$ {available:.2}")]
    SaldoInsuficiente { required: f64, available: f64 },

    #[error("Produto não encontrado: {0}")]
    ProdutoNaoEncontrado(String),

    #[error("Estoque insuficiente para {produto}. Disponível: {disponivel}, Solicitado: {solicitado}")]
    EstoqueInsuficiente {
        produto: String,
        disponivel: f64,
        solicitado: f64,
    },

    #[error("Venda não pode ser alterada. Status atual: {0}")]
    VendaImutavel(String),

    #[error("Venda não está aberta")]
    VendaNaoAberta,

    #[error("Pagamento insuficiente. Total: R$ {total:.2}, Pago: R$ {pago:.2}")]
    PagamentoInsuficiente {
        total: rust_decimal::Decimal,
        pago: rust_decimal::Decimal,
    },

    #[error("Já existe um caixa aberto para este operador")]
    CaixaJaAberto,

    // Auth errors
    #[error("Usuário ou senha inválidos")]
    CredenciaisInvalidas,

    #[error("Sessão expirada")]
    SessaoExpirada,

    #[error("Permissão negada: {0}")]
    PermissaoNegada(String),

    // Hardware errors
    #[error("Impressora não conectada")]
    ImpressoraNaoConectada,

    #[error("Erro de comunicação com hardware: {0}")]
    HardwareError(String),

    #[error("PIN Pad não respondeu")]
    PinPadTimeout,

    // Fiscal errors
    #[error("Erro SEFAZ: {codigo} - {mensagem}")]
    SefazError { codigo: String, mensagem: String },

    #[error("Certificado digital inválido ou expirado")]
    CertificadoInvalido,

    #[error("NFC-e já autorizada, não pode ser alterada")]
    NfceJaAutorizada,

    // TEF errors
    #[error("Transação TEF negada: {0}")]
    TefNegada(String),

    #[error("Timeout na transação TEF")]
    TefTimeout,

    // Sync errors
    #[error("Conflito de sincronização em {entidade}: {detalhes}")]
    SyncConflict { entidade: String, detalhes: String },

    #[error("Sem conexão com servidor")]
    SemConexao,

    // Generic errors
    #[error("Operação não permitida: {0}")]
    OperacaoNaoPermitida(String),

    #[error("Recurso não encontrado: {0}")]
    NaoEncontrado(String),

    #[error("Erro interno: {0}")]
    Internal(String),
}

/// Serializable error for Tauri IPC
/// This is what gets sent to the frontend
#[derive(Debug, Serialize)]
pub struct CommandError {
    pub code: String,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub field: Option<String>,
    pub recoverable: bool,
}

impl From<AppError> for CommandError {
    fn from(error: AppError) -> Self {
        let (code, recoverable, field) = match &error {
            // Database errors - usually recoverable with retry
            AppError::Database(_) => ("DATABASE_ERROR", true, None),
            AppError::Pool(_) => ("POOL_ERROR", true, None),

            // Validation - recoverable by fixing input
            AppError::Validation(_) => ("VALIDATION_ERROR", true, None),
            AppError::RequiredField(f) => ("REQUIRED_FIELD", true, Some(f.clone())),
            AppError::InvalidValue { field, .. } => ("INVALID_VALUE", true, Some(field.clone())),

            // Business logic - depends on context
            AppError::CaixaFechado => ("CAIXA_FECHADO", true, None),
            AppError::SaldoInsuficiente { .. } => ("SALDO_INSUFICIENTE", true, None),
            AppError::ProdutoNaoEncontrado(_) => ("PRODUTO_NAO_ENCONTRADO", true, None),
            AppError::EstoqueInsuficiente { .. } => ("ESTOQUE_INSUFICIENTE", true, None),
            AppError::VendaImutavel(_) => ("VENDA_IMUTAVEL", false, None),
            AppError::VendaNaoAberta => ("VENDA_NAO_ABERTA", false, None),
            AppError::PagamentoInsuficiente { .. } => ("PAGAMENTO_INSUFICIENTE", true, None),
            AppError::CaixaJaAberto => ("CAIXA_JA_ABERTO", false, None),

            // Auth - recoverable by re-login
            AppError::CredenciaisInvalidas => ("CREDENCIAIS_INVALIDAS", true, None),
            AppError::SessaoExpirada => ("SESSAO_EXPIRADA", true, None),
            AppError::PermissaoNegada(_) => ("PERMISSAO_NEGADA", false, None),

            // Hardware - may need manual intervention
            AppError::ImpressoraNaoConectada => ("IMPRESSORA_DESCONECTADA", true, None),
            AppError::HardwareError(_) => ("HARDWARE_ERROR", true, None),
            AppError::PinPadTimeout => ("PINPAD_TIMEOUT", true, None),

            // Fiscal - depends on error
            AppError::SefazError { .. } => ("SEFAZ_ERROR", true, None),
            AppError::CertificadoInvalido => ("CERTIFICADO_INVALIDO", false, None),
            AppError::NfceJaAutorizada => ("NFCE_JA_AUTORIZADA", false, None),

            // TEF
            AppError::TefNegada(_) => ("TEF_NEGADA", true, None),
            AppError::TefTimeout => ("TEF_TIMEOUT", true, None),

            // Sync
            AppError::SyncConflict { .. } => ("SYNC_CONFLICT", true, None),
            AppError::SemConexao => ("SEM_CONEXAO", true, None),

            // Generic
            AppError::OperacaoNaoPermitida(_) => ("OPERACAO_NAO_PERMITIDA", false, None),
            AppError::NaoEncontrado(_) => ("NAO_ENCONTRADO", true, None),
            AppError::Internal(_) => ("INTERNAL_ERROR", false, None),
        };

        CommandError {
            code: code.to_string(),
            message: error.to_string(),
            field,
            recoverable,
        }
    }
}

// Implement Serialize for AppError so it can be returned from Tauri commands
impl Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        CommandError::from(self.clone_as_new()).serialize(serializer)
    }
}

impl AppError {
    // Helper to create a new instance for serialization (since we can't clone all variants)
    fn clone_as_new(&self) -> Self {
        // For serialization, we just need the message
        AppError::Internal(self.to_string())
    }
}

/// Type alias for command results
pub type CommandResult<T> = Result<T, AppError>;

/// Extension trait for adding context to errors
pub trait ResultExt<T> {
    fn with_context(self, context: impl FnOnce() -> String) -> CommandResult<T>;
    fn validation_error(self, field: &str) -> CommandResult<T>;
}

impl<T, E: std::error::Error> ResultExt<T> for Result<T, E> {
    fn with_context(self, context: impl FnOnce() -> String) -> CommandResult<T> {
        self.map_err(|e| AppError::Internal(format!("{}: {}", context(), e)))
    }

    fn validation_error(self, field: &str) -> CommandResult<T> {
        self.map_err(|e| AppError::InvalidValue {
            field: field.to_string(),
            message: e.to_string(),
        })
    }
}
