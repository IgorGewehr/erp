//! Inventory commands

use crate::models::ApiResponse;
use serde::{Deserialize, Serialize};
use rust_decimal::Decimal;

#[derive(Debug, Serialize, Deserialize)]
pub struct NivelTanque {
    pub tanque_id: String,
    pub numero: i32,
    pub combustivel: String,
    pub capacidade: f64,
    pub volume_atual: f64,
    pub percentual: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EntradaEstoqueInput {
    pub produto_id: String,
    pub quantidade: f64,
    pub valor_unitario: Decimal,
    pub documento: Option<String>,
    pub observacao: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SaidaEstoqueInput {
    pub produto_id: String,
    pub quantidade: f64,
    pub motivo: String,
}

#[tauri::command]
pub async fn get_nivel_tanques() -> Result<ApiResponse<Vec<NivelTanque>>, String> {
    // TODO: Implement actual tank level reading
    let tanques = vec![
        NivelTanque {
            tanque_id: "1".to_string(),
            numero: 1,
            combustivel: "gasolina_comum".to_string(),
            capacidade: 15000.0,
            volume_atual: 8500.0,
            percentual: 56.67,
        },
        NivelTanque {
            tanque_id: "2".to_string(),
            numero: 2,
            combustivel: "etanol".to_string(),
            capacidade: 10000.0,
            volume_atual: 7200.0,
            percentual: 72.0,
        },
        NivelTanque {
            tanque_id: "3".to_string(),
            numero: 3,
            combustivel: "diesel_s10".to_string(),
            capacidade: 20000.0,
            volume_atual: 15800.0,
            percentual: 79.0,
        },
    ];
    Ok(ApiResponse::success(tanques))
}

#[tauri::command]
pub async fn registrar_entrada(
    _input: EntradaEstoqueInput,
) -> Result<ApiResponse<()>, String> {
    // TODO: Implement
    Ok(ApiResponse::success(()))
}

#[tauri::command]
pub async fn registrar_saida(
    _input: SaidaEstoqueInput,
) -> Result<ApiResponse<()>, String> {
    // TODO: Implement
    Ok(ApiResponse::success(()))
}
