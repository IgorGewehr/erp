//! User models

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Usuario {
    pub id: String,
    pub nome: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub email: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cpf: Option<String>,
    pub role: UserRole,
    pub ativo: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ultimo_acesso: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Admin,
    Gerente,
    Caixa,
    Frentista,
    Estoquista,
}

impl UserRole {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Admin => "admin",
            Self::Gerente => "gerente",
            Self::Caixa => "caixa",
            Self::Frentista => "frentista",
            Self::Estoquista => "estoquista",
        }
    }

    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "admin" => Some(Self::Admin),
            "gerente" => Some(Self::Gerente),
            "caixa" => Some(Self::Caixa),
            "frentista" => Some(Self::Frentista),
            "estoquista" => Some(Self::Estoquista),
            _ => None,
        }
    }

    pub fn can_manage_users(&self) -> bool {
        matches!(self, Self::Admin | Self::Gerente)
    }

    pub fn can_access_reports(&self) -> bool {
        matches!(self, Self::Admin | Self::Gerente)
    }

    pub fn can_operate_pos(&self) -> bool {
        matches!(self, Self::Admin | Self::Gerente | Self::Caixa)
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginInput {
    pub usuario: String, // email or cpf
    pub senha: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginResponse {
    pub usuario: Usuario,
    pub token: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChangePasswordInput {
    pub senha_atual: String,
    pub nova_senha: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CreateUsuarioInput {
    pub nome: String,
    pub email: Option<String>,
    pub cpf: Option<String>,
    pub senha: String,
    pub role: UserRole,
}
