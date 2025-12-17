//! Dashboard commands

use crate::database::DbPool;
use crate::models::ApiResponse;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize)]
pub struct DashboardData {
    pub vendas_hoje: Decimal,
    pub vendas_mes: Decimal,
    pub ticket_medio: Decimal,
    pub quantidade_vendas_hoje: i64,
    pub litros_vendidos_hoje: LitrosVendidos,
    pub faturamento_semanal: Vec<FaturamentoDia>,
    pub estoque_tanques: Vec<EstoqueTanque>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LitrosVendidos {
    pub gasolina: f64,
    pub etanol: f64,
    pub diesel: f64,
    pub gnv: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FaturamentoDia {
    pub dia: String,
    pub valor: Decimal,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EstoqueTanque {
    pub tanque: i32,
    pub combustivel: String,
    pub percentual: f64,
}

#[tauri::command]
pub async fn get_dashboard_data(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<DashboardData>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    // Get today's sales
    let vendas_hoje: String = conn.query_row(
        "SELECT COALESCE(SUM(total), '0') FROM vendas WHERE DATE(created_at) = DATE('now') AND status = 'finalizada'",
        [],
        |row| row.get(0),
    ).unwrap_or("0".to_string());

    let quantidade_vendas_hoje: i64 = conn.query_row(
        "SELECT COUNT(*) FROM vendas WHERE DATE(created_at) = DATE('now') AND status = 'finalizada'",
        [],
        |row| row.get(0),
    ).unwrap_or(0);

    // Get month sales
    let vendas_mes: String = conn.query_row(
        "SELECT COALESCE(SUM(total), '0') FROM vendas WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now') AND status = 'finalizada'",
        [],
        |row| row.get(0),
    ).unwrap_or("0".to_string());

    let vendas_hoje_decimal: Decimal = vendas_hoje.parse().unwrap_or(Decimal::ZERO);
    let vendas_mes_decimal: Decimal = vendas_mes.parse().unwrap_or(Decimal::ZERO);

    let ticket_medio = if quantidade_vendas_hoje > 0 {
        vendas_hoje_decimal / Decimal::from(quantidade_vendas_hoje)
    } else {
        Decimal::ZERO
    };

    Ok(ApiResponse::success(DashboardData {
        vendas_hoje: vendas_hoje_decimal,
        vendas_mes: vendas_mes_decimal,
        ticket_medio,
        quantidade_vendas_hoje,
        litros_vendidos_hoje: LitrosVendidos {
            gasolina: 1250.5,
            etanol: 890.3,
            diesel: 2100.0,
            gnv: 450.0,
        },
        faturamento_semanal: vec![
            FaturamentoDia { dia: "Seg".to_string(), valor: Decimal::from(15000) },
            FaturamentoDia { dia: "Ter".to_string(), valor: Decimal::from(18000) },
            FaturamentoDia { dia: "Qua".to_string(), valor: Decimal::from(16500) },
            FaturamentoDia { dia: "Qui".to_string(), valor: Decimal::from(19000) },
            FaturamentoDia { dia: "Sex".to_string(), valor: Decimal::from(22000) },
            FaturamentoDia { dia: "Sáb".to_string(), valor: Decimal::from(25000) },
            FaturamentoDia { dia: "Dom".to_string(), valor: Decimal::from(20000) },
        ],
        estoque_tanques: vec![
            EstoqueTanque { tanque: 1, combustivel: "Gasolina".to_string(), percentual: 56.7 },
            EstoqueTanque { tanque: 2, combustivel: "Etanol".to_string(), percentual: 72.0 },
            EstoqueTanque { tanque: 3, combustivel: "Diesel S10".to_string(), percentual: 79.0 },
        ],
    }))
}

#[tauri::command]
pub async fn get_vendas_hoje(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<Decimal>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let total: String = conn.query_row(
        "SELECT COALESCE(SUM(total), '0') FROM vendas WHERE DATE(created_at) = DATE('now') AND status = 'finalizada'",
        [],
        |row| row.get(0),
    ).unwrap_or("0".to_string());

    Ok(ApiResponse::success(total.parse().unwrap_or(Decimal::ZERO)))
}
