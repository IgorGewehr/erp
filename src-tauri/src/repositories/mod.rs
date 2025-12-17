//! Repository layer for data access
//!
//! Isolates database operations from business logic

pub mod venda_repository;
pub mod produto_repository;
pub mod usuario_repository;
pub mod caixa_repository;

pub use venda_repository::VendaRepository;
pub use produto_repository::ProdutoRepository;
pub use usuario_repository::UsuarioRepository;
pub use caixa_repository::CaixaRepository;

use crate::database::ConnectionPool;
use crate::error::CommandResult;

/// Base repository trait
pub trait Repository {
    type Entity;
    type CreateInput;
    type UpdateInput;

    fn find_by_id(&self, id: &str) -> CommandResult<Option<Self::Entity>>;
    fn find_all(&self, limit: i64, offset: i64) -> CommandResult<Vec<Self::Entity>>;
    fn create(&self, input: Self::CreateInput) -> CommandResult<Self::Entity>;
    fn update(&self, id: &str, input: Self::UpdateInput) -> CommandResult<Self::Entity>;
    fn delete(&self, id: &str) -> CommandResult<bool>;
}

/// Helper to get connection from pool
pub fn get_conn(pool: &ConnectionPool) -> CommandResult<r2d2::PooledConnection<r2d2_sqlite::SqliteConnectionManager>> {
    pool.get().map_err(|e| crate::error::AppError::Pool(e))
}
