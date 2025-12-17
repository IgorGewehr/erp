//! Cash register models

use serde::{Deserialize, Serialize};
use super::common::Money;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Caixa {
    pub id: String,
    pub numero: i32,
    pub operador_id: String,
    pub operador_nome: Option<String>,
    pub data_abertura: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub data_fechamento: Option<String>,
    pub valor_abertura: Money,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valor_fechamento: Option<Money>,
    pub status: StatusCaixa,
    pub resumo: Option<ResumoCaixa>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StatusCaixa {
    Aberto,
    Fechado,
    Conferencia,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ResumoCaixa {
    pub total_vendas: Money,
    pub total_dinheiro: Money,
    pub total_pix: Money,
    pub total_debito: Money,
    pub total_credito: Money,
    pub total_voucher: Money,
    pub total_convenio: Money,
    pub total_sangrias: Money,
    pub total_suprimentos: Money,
    pub quantidade_vendas: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MovimentacaoCaixa {
    pub id: String,
    pub caixa_id: String,
    pub tipo: TipoMovimentacaoCaixa,
    pub valor: Money,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub descricao: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub usuario_id: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoMovimentacaoCaixa {
    Entrada,
    Saida,
    Sangria,
    Suprimento,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AbrirCaixaInput {
    pub numero: i32,
    pub valor_abertura: Money,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FecharCaixaInput {
    pub caixa_id: String,
    pub valor_fechamento: Money,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MovimentacaoInput {
    pub caixa_id: String,
    pub tipo: TipoMovimentacaoCaixa,
    pub valor: Money,
    pub descricao: Option<String>,
}
