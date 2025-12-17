//! Product models

use serde::{Deserialize, Serialize};
use super::common::{Money, TipoCombustivel};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Produto {
    pub id: String,
    pub codigo: String,
    pub descricao: String,
    pub tipo: TipoProduto,
    pub unidade: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ncm: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cest: Option<String>,
    pub preco_compra: Money,
    pub preco_venda: Money,
    pub margem_lucro: Money,
    pub estoque_minimo: f64,
    pub estoque_atual: f64,
    pub ativo: bool,
    // Campos específicos para combustível
    #[serde(skip_serializing_if = "Option::is_none")]
    pub tipo_combustivel: Option<TipoCombustivel>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub codigo_anp: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub aliquota_icms: Option<Money>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub aliquota_pis: Option<Money>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub aliquota_cofins: Option<Money>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoProduto {
    Combustivel,
    Lubrificante,
    Aditivo,
    Filtro,
    Outros,
}

impl TipoProduto {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Combustivel => "combustivel",
            Self::Lubrificante => "lubrificante",
            Self::Aditivo => "aditivo",
            Self::Filtro => "filtro",
            Self::Outros => "outros",
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CreateProdutoInput {
    pub codigo: String,
    pub descricao: String,
    pub tipo: TipoProduto,
    pub unidade: String,
    pub ncm: Option<String>,
    pub cest: Option<String>,
    pub preco_compra: Money,
    pub preco_venda: Money,
    pub estoque_minimo: f64,
    pub tipo_combustivel: Option<TipoCombustivel>,
    pub codigo_anp: Option<String>,
    pub aliquota_icms: Option<Money>,
    pub aliquota_pis: Option<Money>,
    pub aliquota_cofins: Option<Money>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UpdateProdutoInput {
    pub descricao: Option<String>,
    pub preco_compra: Option<Money>,
    pub preco_venda: Option<Money>,
    pub estoque_minimo: Option<f64>,
    pub ativo: Option<bool>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ProdutoFiltro {
    pub termo: Option<String>,
    pub tipo: Option<TipoProduto>,
    pub tipo_combustivel: Option<TipoCombustivel>,
    pub ativo: Option<bool>,
    pub page: Option<i64>,
    pub page_size: Option<i64>,
}
