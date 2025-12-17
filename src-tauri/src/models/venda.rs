//! Sales models

use serde::{Deserialize, Serialize};
use super::common::Money;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Venda {
    pub id: String,
    pub numero: i64,
    pub serie: String,
    pub cliente_id: Option<String>,
    pub vendedor_id: String,
    pub caixa_id: String,
    pub subtotal: Money,
    pub desconto: Money,
    pub acrescimo: Money,
    pub total: Money,
    pub troco: Money,
    pub status: StatusVenda,
    pub items: Vec<ItemVenda>,
    pub pagamentos: Vec<Pagamento>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StatusVenda {
    Aberta,
    Finalizada,
    Cancelada,
}

impl StatusVenda {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Aberta => "aberta",
            Self::Finalizada => "finalizada",
            Self::Cancelada => "cancelada",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ItemVenda {
    pub id: String,
    pub produto_id: String,
    pub descricao: String,
    pub quantidade: f64,
    pub valor_unitario: Money,
    pub desconto: Money,
    pub valor_total: Money,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cfop: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cst: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Pagamento {
    pub id: String,
    pub forma: FormaPagamento,
    pub valor: Money,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub parcelas: Option<i32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub bandeira: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub nsu: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub autorizacao: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FormaPagamento {
    Dinheiro,
    Pix,
    Debito,
    CreditoVista,
    CreditoParcelado,
    Voucher,
    Convenio,
}

impl FormaPagamento {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Dinheiro => "dinheiro",
            Self::Pix => "pix",
            Self::Debito => "debito",
            Self::CreditoVista => "credito_vista",
            Self::CreditoParcelado => "credito_parcelado",
            Self::Voucher => "voucher",
            Self::Convenio => "convenio",
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarVendaInput {
    pub cliente_id: Option<String>,
    pub items: Vec<ItemVendaInput>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ItemVendaInput {
    pub produto_id: String,
    pub quantidade: f64,
    pub valor_unitario: Money,
    pub desconto: Option<Money>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FinalizarVendaInput {
    pub venda_id: String,
    pub pagamentos: Vec<PagamentoInput>,
    pub desconto: Option<Money>,
    pub acrescimo: Option<Money>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PagamentoInput {
    pub forma: FormaPagamento,
    pub valor: Money,
    pub parcelas: Option<i32>,
    pub bandeira: Option<String>,
    pub nsu: Option<String>,
    pub autorizacao: Option<String>,
}

#[derive(Debug, Default, Serialize, Deserialize)]
pub struct VendaFiltro {
    pub data_inicio: Option<String>,
    pub data_fim: Option<String>,
    pub status: Option<StatusVenda>,
    pub cliente_id: Option<String>,
    pub vendedor_id: Option<String>,
    pub caixa_id: Option<String>,
    pub page: Option<i64>,
    pub page_size: Option<i64>,
}
