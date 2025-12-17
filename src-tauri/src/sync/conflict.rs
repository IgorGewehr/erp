//! Conflict resolution strategies for offline sync
//!
//! Based on: https://github.com/b-straub/SqliteWasmBlazor

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

/// Conflict resolution strategy
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConflictStrategy {
    /// Last write wins based on updated_at timestamp
    LastWriteWins,
    /// Local changes always win (prefer offline changes)
    LocalWins,
    /// Server changes always win
    ServerWins,
    /// Manual resolution required
    Manual,
    /// Merge fields where possible
    Merge,
}

impl Default for ConflictStrategy {
    fn default() -> Self {
        Self::LastWriteWins
    }
}

/// Represents a sync conflict
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SyncConflict {
    pub id: String,
    pub entity_type: String,
    pub entity_id: String,
    pub local_data: serde_json::Value,
    pub server_data: serde_json::Value,
    pub local_updated_at: DateTime<Utc>,
    pub server_updated_at: DateTime<Utc>,
    pub strategy: ConflictStrategy,
    pub resolved: bool,
    pub resolution: Option<ConflictResolution>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConflictResolution {
    AcceptLocal,
    AcceptServer,
    Merged(serde_json::Value),
    Skipped,
}

/// Conflict resolver
pub struct ConflictResolver {
    default_strategy: ConflictStrategy,
}

impl ConflictResolver {
    pub fn new(strategy: ConflictStrategy) -> Self {
        Self {
            default_strategy: strategy,
        }
    }

    /// Resolve a conflict based on strategy
    pub fn resolve(&self, conflict: &SyncConflict) -> ConflictResolution {
        match conflict.strategy {
            ConflictStrategy::LastWriteWins => {
                if conflict.local_updated_at > conflict.server_updated_at {
                    ConflictResolution::AcceptLocal
                } else {
                    ConflictResolution::AcceptServer
                }
            }
            ConflictStrategy::LocalWins => ConflictResolution::AcceptLocal,
            ConflictStrategy::ServerWins => ConflictResolution::AcceptServer,
            ConflictStrategy::Merge => self.try_merge(conflict),
            ConflictStrategy::Manual => ConflictResolution::Skipped,
        }
    }

    /// Try to merge two JSON objects
    fn try_merge(&self, conflict: &SyncConflict) -> ConflictResolution {
        if let (Some(local_obj), Some(server_obj)) = (
            conflict.local_data.as_object(),
            conflict.server_data.as_object(),
        ) {
            let mut merged = server_obj.clone();

            // For each field in local that differs from server,
            // keep the one with newer timestamp
            for (key, local_value) in local_obj {
                if let Some(server_value) = server_obj.get(key) {
                    if local_value != server_value {
                        // If local is newer, use local value
                        if conflict.local_updated_at > conflict.server_updated_at {
                            merged.insert(key.clone(), local_value.clone());
                        }
                        // Otherwise keep server value (already in merged)
                    }
                } else {
                    // Field only exists in local, add it
                    merged.insert(key.clone(), local_value.clone());
                }
            }

            ConflictResolution::Merged(serde_json::Value::Object(merged))
        } else {
            // Can't merge non-objects, fall back to last write wins
            if conflict.local_updated_at > conflict.server_updated_at {
                ConflictResolution::AcceptLocal
            } else {
                ConflictResolution::AcceptServer
            }
        }
    }

    /// Get the default strategy
    pub fn default_strategy(&self) -> ConflictStrategy {
        self.default_strategy
    }
}

/// Entity-specific conflict strategies
pub fn get_strategy_for_entity(entity_type: &str) -> ConflictStrategy {
    match entity_type {
        // Vendas: sempre local wins (não pode perder venda offline)
        "vendas" | "itens_venda" | "pagamentos" => ConflictStrategy::LocalWins,

        // Movimentações de caixa: local wins
        "caixas" | "movimentacoes_caixa" => ConflictStrategy::LocalWins,

        // Abastecimentos: local wins (dados do posto)
        "abastecimentos" => ConflictStrategy::LocalWins,

        // Notas fiscais: server wins (estado fiscal é definitivo)
        "notas_fiscais" => ConflictStrategy::ServerWins,

        // Produtos/preços: server wins (preços centralizados)
        "produtos" => ConflictStrategy::ServerWins,

        // Clientes: merge (pode ter atualizações de ambos os lados)
        "clientes" => ConflictStrategy::Merge,

        // Config: server wins
        "config" => ConflictStrategy::ServerWins,

        // Default: last write wins
        _ => ConflictStrategy::LastWriteWins,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_last_write_wins() {
        let resolver = ConflictResolver::new(ConflictStrategy::LastWriteWins);

        let conflict = SyncConflict {
            id: "1".to_string(),
            entity_type: "test".to_string(),
            entity_id: "123".to_string(),
            local_data: serde_json::json!({"name": "local"}),
            server_data: serde_json::json!({"name": "server"}),
            local_updated_at: Utc::now(),
            server_updated_at: Utc::now() - chrono::Duration::hours(1),
            strategy: ConflictStrategy::LastWriteWins,
            resolved: false,
            resolution: None,
            created_at: Utc::now(),
        };

        let resolution = resolver.resolve(&conflict);
        assert!(matches!(resolution, ConflictResolution::AcceptLocal));
    }
}
