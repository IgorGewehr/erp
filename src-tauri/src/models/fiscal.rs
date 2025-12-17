//! Fiscal document models (NF-e, NFC-e, SAT)

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NotaFiscal {
    pub id: String,
    pub tipo: TipoDocumentoFiscal,
    pub numero: i64,
    pub serie: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub chave_acesso: Option<String>,
    pub data_emissao: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub data_autorizacao: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub protocolo: Option<String>,
    pub status: StatusNotaFiscal,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub xml: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub danfe: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub venda_id: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TipoDocumentoFiscal {
    Nfe,
    Nfce,
    Sat,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StatusNotaFiscal {
    Pendente,
    Autorizada,
    Cancelada,
    Denegada,
    Rejeitada,
    Contingencia,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EmitirNfceInput {
    pub venda_id: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CancelarNfceInput {
    pub chave_acesso: String,
    pub justificativa: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StatusSefaz {
    pub online: bool,
    pub ambiente: String,
    pub uf: String,
    pub tempo_resposta_ms: Option<u64>,
    pub ultima_verificacao: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ConfiguracaoFiscal {
    pub ambiente: AmbienteFiscal,
    pub regime_tributario: RegimeTributario,
    pub serie_nfe: String,
    pub serie_nfce: String,
    pub proximo_numero_nfe: i64,
    pub proximo_numero_nfce: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub csc: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub id_token: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AmbienteFiscal {
    Producao,
    Homologacao,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RegimeTributario {
    #[serde(rename = "1")]
    SimplesNacional = 1,
    #[serde(rename = "2")]
    LucroPresumido = 2,
    #[serde(rename = "3")]
    LucroReal = 3,
}
