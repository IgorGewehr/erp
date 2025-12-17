//! Usuario repository

use crate::database::ConnectionPool;
use crate::error::{AppError, CommandResult};
use crate::models::{Usuario, UserRole};

pub struct UsuarioRepository<'a> {
    pool: &'a ConnectionPool,
}

impl<'a> UsuarioRepository<'a> {
    pub fn new(pool: &'a ConnectionPool) -> Self {
        Self { pool }
    }

    pub fn find_by_id(&self, id: &str) -> CommandResult<Option<Usuario>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            "SELECT id, nome, email, cpf, role, ativo, ultimo_acesso, created_at FROM usuarios WHERE id = ?1",
            [id],
            |row| self.map_usuario(row),
        );

        match result {
            Ok(usuario) => Ok(Some(usuario)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn find_by_credentials(&self, login: &str) -> CommandResult<Option<(Usuario, String)>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            "SELECT id, nome, email, cpf, role, ativo, ultimo_acesso, created_at, senha_hash
             FROM usuarios
             WHERE (email = ?1 OR cpf = ?1) AND ativo = 1",
            [login],
            |row| {
                let usuario = Usuario {
                    id: row.get(0)?,
                    nome: row.get(1)?,
                    email: row.get(2)?,
                    cpf: row.get(3)?,
                    role: UserRole::from_str(&row.get::<_, String>(4)?).unwrap_or(UserRole::Caixa),
                    ativo: row.get(5)?,
                    ultimo_acesso: row.get(6)?,
                    created_at: row.get(7)?,
                };
                let hash: String = row.get(8)?;
                Ok((usuario, hash))
            },
        );

        match result {
            Ok(data) => Ok(Some(data)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn update_ultimo_acesso(&self, id: &str) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            "UPDATE usuarios SET ultimo_acesso = datetime('now') WHERE id = ?1",
            [id],
        )?;

        Ok(())
    }

    pub fn update_senha(&self, id: &str, senha_hash: &str) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            "UPDATE usuarios SET senha_hash = ?1, updated_at = datetime('now') WHERE id = ?2",
            [senha_hash, id],
        )?;

        Ok(())
    }

    fn map_usuario(&self, row: &rusqlite::Row) -> rusqlite::Result<Usuario> {
        Ok(Usuario {
            id: row.get(0)?,
            nome: row.get(1)?,
            email: row.get(2)?,
            cpf: row.get(3)?,
            role: UserRole::from_str(&row.get::<_, String>(4)?).unwrap_or(UserRole::Caixa),
            ativo: row.get(5)?,
            ultimo_acesso: row.get(6)?,
            created_at: row.get(7)?,
        })
    }
}
