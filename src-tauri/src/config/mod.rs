//! Application configuration module

use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    pub database_path: PathBuf,
    pub log_level: String,
    pub backup_dir: PathBuf,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            database_path: PathBuf::from("erp_posto.db"),
            log_level: "info".to_string(),
            backup_dir: PathBuf::from("backups"),
        }
    }
}
