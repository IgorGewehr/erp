//! Backup service for data protection

use std::path::Path;
use anyhow::Result;

pub struct BackupService;

impl BackupService {
    pub fn create_backup(db_path: &Path, backup_dir: &Path) -> Result<String> {
        let timestamp = chrono::Utc::now().format("%Y%m%d_%H%M%S");
        let backup_name = format!("backup_{}.db", timestamp);
        let backup_path = backup_dir.join(&backup_name);

        std::fs::copy(db_path, &backup_path)?;

        Ok(backup_name)
    }

    pub fn restore_backup(backup_path: &Path, db_path: &Path) -> Result<()> {
        std::fs::copy(backup_path, db_path)?;
        Ok(())
    }

    pub fn list_backups(backup_dir: &Path) -> Result<Vec<String>> {
        let mut backups = Vec::new();

        for entry in std::fs::read_dir(backup_dir)? {
            let entry = entry?;
            if let Some(name) = entry.file_name().to_str() {
                if name.starts_with("backup_") && name.ends_with(".db") {
                    backups.push(name.to_string());
                }
            }
        }

        backups.sort_by(|a, b| b.cmp(a)); // Most recent first
        Ok(backups)
    }
}
