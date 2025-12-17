//! Database schema helpers and queries

use rusqlite::{Connection, Result};

/// Check if a table exists
pub fn table_exists(conn: &Connection, table_name: &str) -> Result<bool> {
    let count: i32 = conn.query_row(
        "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name=?1",
        [table_name],
        |row| row.get(0),
    )?;
    Ok(count > 0)
}

/// Get row count for a table
pub fn count_rows(conn: &Connection, table_name: &str) -> Result<i64> {
    let query = format!("SELECT COUNT(*) FROM {}", table_name);
    let count: i64 = conn.query_row(&query, [], |row| row.get(0))?;
    Ok(count)
}

/// Backup database to a file
pub fn backup_database(conn: &Connection, backup_path: &str) -> Result<()> {
    conn.execute(&format!("VACUUM INTO '{}'", backup_path), [])?;
    Ok(())
}

/// Get database statistics
pub fn get_stats(conn: &Connection) -> Result<DatabaseStats> {
    let page_count: i64 = conn.query_row("PRAGMA page_count", [], |row| row.get(0))?;
    let page_size: i64 = conn.query_row("PRAGMA page_size", [], |row| row.get(0))?;
    let freelist_count: i64 = conn.query_row("PRAGMA freelist_count", [], |row| row.get(0))?;

    Ok(DatabaseStats {
        size_bytes: page_count * page_size,
        page_count,
        page_size,
        freelist_count,
    })
}

#[derive(Debug, serde::Serialize)]
pub struct DatabaseStats {
    pub size_bytes: i64,
    pub page_count: i64,
    pub page_size: i64,
    pub freelist_count: i64,
}
