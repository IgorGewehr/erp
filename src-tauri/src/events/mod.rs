//! Event system for inter-module communication
//!
//! Allows decoupled communication between backend modules and frontend

use serde::Serialize;
use tauri::{AppHandle, Emitter};

/// Event types that can be emitted to the frontend
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", content = "payload")]
pub enum AppEvent {
    // Venda events
    VendaCriada { venda_id: String },
    VendaFinalizada { venda_id: String, total: f64 },
    VendaCancelada { venda_id: String },

    // Caixa events
    CaixaAberto { caixa_id: String, numero: i32 },
    CaixaFechado { caixa_id: String },
    SangriaRegistrada { valor: f64 },
    SuprimentoRegistrado { valor: f64 },

    // Estoque events
    EstoqueBaixo { produto_id: String, produto: String, atual: f64, minimo: f64 },
    TanqueBaixo { tanque: i32, combustivel: String, percentual: f64 },

    // Hardware events
    ImpressoraConectada,
    ImpressoraDesconectada,
    PinPadConectado,
    PinPadDesconectado,
    GavetaAberta,

    // Fiscal events
    NfceAutorizada { chave: String },
    NfceRejeitada { motivo: String },
    SefazOffline,
    SefazOnline,

    // TEF events
    TefIniciada { nsu: String },
    TefAprovada { nsu: String, bandeira: String },
    TefNegada { nsu: String, motivo: String },

    // Sync events
    SyncIniciada,
    SyncConcluida { sincronizados: i32 },
    SyncFalhou { erro: String },
    ConflitosDetectados { quantidade: i32 },

    // Connection events
    OnlineStatusChanged { online: bool },

    // Notification
    Notificacao { titulo: String, mensagem: String, tipo: NotificationType },
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum NotificationType {
    Info,
    Success,
    Warning,
    Error,
}

/// Event emitter helper
pub struct EventEmitter {
    app: AppHandle,
}

impl EventEmitter {
    pub fn new(app: AppHandle) -> Self {
        Self { app }
    }

    /// Emit an event to all windows
    pub fn emit(&self, event: AppEvent) {
        let event_name = match &event {
            AppEvent::VendaCriada { .. } => "venda:criada",
            AppEvent::VendaFinalizada { .. } => "venda:finalizada",
            AppEvent::VendaCancelada { .. } => "venda:cancelada",
            AppEvent::CaixaAberto { .. } => "caixa:aberto",
            AppEvent::CaixaFechado { .. } => "caixa:fechado",
            AppEvent::SangriaRegistrada { .. } => "caixa:sangria",
            AppEvent::SuprimentoRegistrado { .. } => "caixa:suprimento",
            AppEvent::EstoqueBaixo { .. } => "estoque:baixo",
            AppEvent::TanqueBaixo { .. } => "tanque:baixo",
            AppEvent::ImpressoraConectada => "hardware:impressora:conectada",
            AppEvent::ImpressoraDesconectada => "hardware:impressora:desconectada",
            AppEvent::PinPadConectado => "hardware:pinpad:conectado",
            AppEvent::PinPadDesconectado => "hardware:pinpad:desconectado",
            AppEvent::GavetaAberta => "hardware:gaveta:aberta",
            AppEvent::NfceAutorizada { .. } => "fiscal:nfce:autorizada",
            AppEvent::NfceRejeitada { .. } => "fiscal:nfce:rejeitada",
            AppEvent::SefazOffline => "fiscal:sefaz:offline",
            AppEvent::SefazOnline => "fiscal:sefaz:online",
            AppEvent::TefIniciada { .. } => "tef:iniciada",
            AppEvent::TefAprovada { .. } => "tef:aprovada",
            AppEvent::TefNegada { .. } => "tef:negada",
            AppEvent::SyncIniciada => "sync:iniciada",
            AppEvent::SyncConcluida { .. } => "sync:concluida",
            AppEvent::SyncFalhou { .. } => "sync:falhou",
            AppEvent::ConflitosDetectados { .. } => "sync:conflitos",
            AppEvent::OnlineStatusChanged { .. } => "connection:status",
            AppEvent::Notificacao { .. } => "app:notificacao",
        };

        if let Err(e) = self.app.emit(event_name, &event) {
            tracing::warn!("Failed to emit event {}: {}", event_name, e);
        }
    }

    /// Emit a notification to the user
    pub fn notify(&self, titulo: &str, mensagem: &str, tipo: NotificationType) {
        self.emit(AppEvent::Notificacao {
            titulo: titulo.to_string(),
            mensagem: mensagem.to_string(),
            tipo,
        });
    }

    /// Emit success notification
    pub fn success(&self, mensagem: &str) {
        self.notify("Sucesso", mensagem, NotificationType::Success);
    }

    /// Emit error notification
    pub fn error(&self, mensagem: &str) {
        self.notify("Erro", mensagem, NotificationType::Error);
    }

    /// Emit warning notification
    pub fn warning(&self, mensagem: &str) {
        self.notify("Atenção", mensagem, NotificationType::Warning);
    }
}
