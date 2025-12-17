//! Fuel dispensing commands

use crate::models::ApiResponse;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct StatusBomba {
    pub numero: i32,
    pub status: String,
    pub combustivel: String,
    pub encerrante: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct IniciarAbastecimentoInput {
    pub bomba_numero: i32,
    pub bico_numero: i32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FinalizarAbastecimentoInput {
    pub abastecimento_id: String,
    pub litros: f64,
    pub valor_total: f64,
}

#[tauri::command]
pub async fn iniciar_abastecimento(
    _input: IniciarAbastecimentoInput,
) -> Result<ApiResponse<String>, String> {
    // TODO: Implement pump communication
    let id = uuid::Uuid::new_v4().to_string();
    Ok(ApiResponse::success(id))
}

#[tauri::command]
pub async fn finalizar_abastecimento(
    _input: FinalizarAbastecimentoInput,
) -> Result<ApiResponse<()>, String> {
    // TODO: Implement
    Ok(ApiResponse::success(()))
}

#[tauri::command]
pub async fn get_status_bombas() -> Result<ApiResponse<Vec<StatusBomba>>, String> {
    // TODO: Implement actual pump status reading
    let bombas = vec![
        StatusBomba { numero: 1, status: "livre".to_string(), combustivel: "gasolina_comum".to_string(), encerrante: 12345.678 },
        StatusBomba { numero: 2, status: "livre".to_string(), combustivel: "etanol".to_string(), encerrante: 9876.543 },
        StatusBomba { numero: 3, status: "livre".to_string(), combustivel: "diesel_s10".to_string(), encerrante: 45678.901 },
    ];
    Ok(ApiResponse::success(bombas))
}
