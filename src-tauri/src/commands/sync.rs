//! Sync commands for offline-first functionality

use crate::database::DbPool;
use crate::models::ApiResponse;
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize)]
pub struct SyncStatus {
    pub pending: i64,
    pub last_sync: Option<String>,
    pub is_syncing: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct QueueOperationInput {
    pub operation_type: String,
    pub entity: String,
    pub data: serde_json::Value,
}

#[tauri::command]
pub async fn get_sync_status(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<SyncStatus>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let pending: i64 = conn
        .query_row("SELECT COUNT(*) FROM sync_queue", [], |row| row.get(0))
        .unwrap_or(0);

    Ok(ApiResponse::success(SyncStatus {
        pending,
        last_sync: None, // TODO: Store last sync time
        is_syncing: false,
    }))
}

#[tauri::command]
pub async fn sync_pending_operations(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<i64>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    // TODO: Implement actual sync logic
    // 1. Get all pending operations
    // 2. Send to server
    // 3. Remove synced operations
    // 4. Handle conflicts

    let synced: i64 = 0;

    // For now, just count and return
    let _pending: i64 = conn
        .query_row("SELECT COUNT(*) FROM sync_queue", [], |row| row.get(0))
        .unwrap_or(0);

    Ok(ApiResponse::success(synced))
}

#[tauri::command]
pub async fn queue_sync_operation(
    pool: State<'_, DbPool>,
    input: QueueOperationInput,
) -> Result<ApiResponse<String>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let id = uuid::Uuid::new_v4().to_string();

    conn.execute(
        "INSERT INTO sync_queue (id, operation_type, entity, data) VALUES (?1, ?2, ?3, ?4)",
        rusqlite::params![
            &id,
            &input.operation_type,
            &input.entity,
            input.data.to_string(),
        ],
    ).map_err(|e| e.to_string())?;

    Ok(ApiResponse::success(id))
}
