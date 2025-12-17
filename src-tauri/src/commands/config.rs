//! Configuration commands

use crate::database::DbPool;
use crate::models::ApiResponse;
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SystemConfig {
    pub posto: PostoConfig,
    pub fiscal: FiscalConfig,
    pub hardware: HardwareConfig,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PostoConfig {
    pub razao_social: String,
    pub nome_fantasia: String,
    pub cnpj: String,
    pub inscricao_estadual: Option<String>,
    pub endereco: String,
    pub cidade: String,
    pub uf: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FiscalConfig {
    pub ambiente: String,
    pub regime_tributario: i32,
    pub serie_nfce: String,
    pub csc: Option<String>,
    pub id_token: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HardwareConfig {
    pub impressora_porta: String,
    pub impressora_modelo: String,
    pub tef_provedor: String,
    pub tef_ip: Option<String>,
}

#[tauri::command]
pub async fn get_config(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<SystemConfig>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let config_json: Result<String, _> = conn.query_row(
        "SELECT data FROM config WHERE id = 1",
        [],
        |row| row.get(0),
    );

    match config_json {
        Ok(json) => {
            let config: SystemConfig = serde_json::from_str(&json)
                .unwrap_or_else(|_| default_config());
            Ok(ApiResponse::success(config))
        }
        Err(_) => Ok(ApiResponse::success(default_config())),
    }
}

#[tauri::command]
pub async fn update_config(
    pool: State<'_, DbPool>,
    config: SystemConfig,
) -> Result<ApiResponse<()>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let json = serde_json::to_string(&config).map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT OR REPLACE INTO config (id, data, updated_at) VALUES (1, ?1, datetime('now'))",
        [&json],
    ).map_err(|e| e.to_string())?;

    Ok(ApiResponse::success(()))
}

fn default_config() -> SystemConfig {
    SystemConfig {
        posto: PostoConfig {
            razao_social: "POSTO EXEMPLO LTDA".to_string(),
            nome_fantasia: "Posto Exemplo".to_string(),
            cnpj: "00.000.000/0001-00".to_string(),
            inscricao_estadual: None,
            endereco: "Rua Exemplo, 123".to_string(),
            cidade: "São Paulo".to_string(),
            uf: "SP".to_string(),
        },
        fiscal: FiscalConfig {
            ambiente: "homologacao".to_string(),
            regime_tributario: 1,
            serie_nfce: "1".to_string(),
            csc: None,
            id_token: None,
        },
        hardware: HardwareConfig {
            impressora_porta: "USB001".to_string(),
            impressora_modelo: "Epson TM-T20X".to_string(),
            tef_provedor: "sitef".to_string(),
            tef_ip: None,
        },
    }
}
