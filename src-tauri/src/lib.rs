//! # ERP Posto - Backend Library
//!
//! Sistema ERP para postos de combustível com suporte offline-first,
//! emissão fiscal (NF-e/NFC-e/SAT), TEF e comunicação com hardware.

// Core modules
pub mod error;
pub mod database;
pub mod models;
pub mod repositories;
pub mod events;

// Feature modules
pub mod commands;
pub mod services;
pub mod utils;
pub mod config;

// Hardware & integration modules
pub mod hardware;
pub mod fiscal;
pub mod tef;
pub mod sync;

use tauri::Manager;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

/// Initializes the application
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Initialize logging
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "erp_posto=debug,tauri=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    tracing::info!("Starting ERP Posto v{}", env!("CARGO_PKG_VERSION"));

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_os::init())
        .setup(|app| {
            // Initialize database
            let app_handle = app.handle().clone();
            let db_path = app_handle
                .path()
                .app_data_dir()
                .expect("Failed to get app data dir")
                .join("erp_posto.db");

            tracing::info!("Database path: {:?}", db_path);

            // Create data directory if it doesn't exist
            if let Some(parent) = db_path.parent() {
                std::fs::create_dir_all(parent).expect("Failed to create data directory");
            }

            // Initialize database connection pool
            let pool = database::init_pool(&db_path).expect("Failed to initialize database");

            // Run migrations
            database::run_migrations(&pool).expect("Failed to run migrations");

            // Store pool in app state
            app.manage(database::DbPool(pool));

            // Initialize hardware monitoring
            #[cfg(not(debug_assertions))]
            {
                let _handle = app_handle.clone();
                std::thread::spawn(move || {
                    hardware::start_monitoring(_handle);
                });
            }

            tracing::info!("Application setup complete");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Auth commands
            commands::auth::login,
            commands::auth::logout,
            commands::auth::get_current_user,
            commands::auth::change_password,

            // Vendas commands
            commands::vendas::criar_venda,
            commands::vendas::finalizar_venda,
            commands::vendas::cancelar_venda,
            commands::vendas::buscar_venda,
            commands::vendas::listar_vendas,

            // Produtos commands
            commands::produtos::buscar_produto,
            commands::produtos::listar_produtos,
            commands::produtos::criar_produto,
            commands::produtos::atualizar_produto,

            // Caixa commands
            commands::caixa::abrir_caixa,
            commands::caixa::fechar_caixa,
            commands::caixa::get_caixa_atual,
            commands::caixa::registrar_sangria,
            commands::caixa::registrar_suprimento,

            // Abastecimento commands
            commands::abastecimento::iniciar_abastecimento,
            commands::abastecimento::finalizar_abastecimento,
            commands::abastecimento::get_status_bombas,

            // Estoque commands
            commands::estoque::get_nivel_tanques,
            commands::estoque::registrar_entrada,
            commands::estoque::registrar_saida,

            // Fiscal commands
            commands::fiscal::emitir_nfce,
            commands::fiscal::cancelar_nfce,
            commands::fiscal::consultar_status_sefaz,
            commands::fiscal::imprimir_danfe,

            // TEF commands
            commands::tef::iniciar_transacao,
            commands::tef::cancelar_transacao,
            commands::tef::consultar_transacao,

            // Hardware commands
            commands::hardware::get_hardware_status,
            commands::hardware::testar_impressora,
            commands::hardware::abrir_gaveta,

            // Sync commands
            commands::sync::get_sync_status,
            commands::sync::sync_pending_operations,
            commands::sync::queue_sync_operation,

            // Config commands
            commands::config::get_config,
            commands::config::update_config,

            // Dashboard commands
            commands::dashboard::get_dashboard_data,
            commands::dashboard::get_vendas_hoje,

            // Relatórios commands
            commands::relatorios::gerar_relatorio_vendas,
            commands::relatorios::gerar_lmc,
            commands::relatorios::exportar_xml,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
