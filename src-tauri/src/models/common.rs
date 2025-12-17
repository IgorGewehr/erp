//! Common types and traits

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use rust_decimal::Decimal;

/// API Response wrapper
#[derive(Debug, Serialize, Deserialize)]
pub struct ApiResponse<T> {
    pub success: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub data: Option<T>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<ApiError>,
}

impl<T> ApiResponse<T> {
    pub fn success(data: T) -> Self {
        Self {
            success: true,
            data: Some(data),
            error: None,
        }
    }

    pub fn error(code: impl Into<String>, message: impl Into<String>) -> Self {
        Self {
            success: false,
            data: None,
            error: Some(ApiError {
                code: code.into(),
                message: message.into(),
                details: None,
            }),
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ApiError {
    pub code: String,
    pub message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub details: Option<serde_json::Value>,
}

/// Paginated response
#[derive(Debug, Serialize, Deserialize)]
pub struct PaginatedResponse<T> {
    pub items: Vec<T>,
    pub total: i64,
    pub page: i64,
    pub page_size: i64,
    pub total_pages: i64,
}

impl<T> PaginatedResponse<T> {
    pub fn new(items: Vec<T>, total: i64, page: i64, page_size: i64) -> Self {
        let total_pages = (total as f64 / page_size as f64).ceil() as i64;
        Self {
            items,
            total,
            page,
            page_size,
            total_pages,
        }
    }
}

/// Address
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Endereco {
    pub logradouro: String,
    pub numero: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub complemento: Option<String>,
    pub bairro: String,
    pub cidade: String,
    pub uf: String,
    pub cep: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ibge: Option<String>,
}

/// Fuel types
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoCombustivel {
    GasolinaComum,
    GasolinaAditivada,
    Etanol,
    DieselS10,
    DieselS500,
    Gnv,
}

impl TipoCombustivel {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::GasolinaComum => "gasolina_comum",
            Self::GasolinaAditivada => "gasolina_aditivada",
            Self::Etanol => "etanol",
            Self::DieselS10 => "diesel_s10",
            Self::DieselS500 => "diesel_s500",
            Self::Gnv => "gnv",
        }
    }

    pub fn label(&self) -> &'static str {
        match self {
            Self::GasolinaComum => "Gasolina Comum",
            Self::GasolinaAditivada => "Gasolina Aditivada",
            Self::Etanol => "Etanol",
            Self::DieselS10 => "Diesel S10",
            Self::DieselS500 => "Diesel S500",
            Self::Gnv => "GNV",
        }
    }
}

/// Money type alias for clarity
pub type Money = Decimal;

/// Timestamp type alias
pub type Timestamp = DateTime<Utc>;
