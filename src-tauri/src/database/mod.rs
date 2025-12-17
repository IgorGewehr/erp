//! Database module for SQLite offline-first storage
//!
//! Uses connection pooling and supports automatic migrations

mod migrations;
pub mod schema;

use r2d2::Pool;
use r2d2_sqlite::SqliteConnectionManager;
use rusqlite::OpenFlags;
use std::path::Path;
use thiserror::Error;

pub type ConnectionPool = Pool<SqliteConnectionManager>;

/// Wrapper for the database connection pool (to be used as Tauri state)
pub struct DbPool(pub ConnectionPool);

#[derive(Error, Debug)]
pub enum DatabaseError {
    #[error("Failed to open database: {0}")]
    OpenError(#[from] rusqlite::Error),

    #[error("Pool error: {0}")]
    PoolError(#[from] r2d2::Error),

    #[error("Migration error: {0}")]
    MigrationError(String),
}

/// Initialize the database connection pool
pub fn init_pool(db_path: &Path) -> Result<ConnectionPool, DatabaseError> {
    let manager = SqliteConnectionManager::file(db_path)
        .with_flags(
            OpenFlags::SQLITE_OPEN_READ_WRITE
                | OpenFlags::SQLITE_OPEN_CREATE
                | OpenFlags::SQLITE_OPEN_FULL_MUTEX,
        )
        .with_init(|conn| {
            // Enable WAL mode for better concurrent access and crash recovery
            conn.execute_batch(
                "
                PRAGMA journal_mode = WAL;
                PRAGMA synchronous = NORMAL;
                PRAGMA foreign_keys = ON;
                PRAGMA busy_timeout = 5000;
                PRAGMA cache_size = -64000;
                PRAGMA temp_store = MEMORY;
                ",
            )?;
            Ok(())
        });

    let pool = Pool::builder()
        .max_size(10)
        .min_idle(Some(2))
        .build(manager)?;

    Ok(pool)
}

/// Run database migrations
pub fn run_migrations(pool: &ConnectionPool) -> Result<(), DatabaseError> {
    let conn = pool.get()?;
    migrations::run_all(&conn)?;
    Ok(())
}

/// Get a connection from the pool
pub fn get_connection(pool: &ConnectionPool) -> Result<r2d2::PooledConnection<SqliteConnectionManager>, DatabaseError> {
    Ok(pool.get()?)
}
