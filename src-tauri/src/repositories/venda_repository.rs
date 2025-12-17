//! Venda (Sale) repository

use crate::database::ConnectionPool;
use crate::error::{AppError, CommandResult};
use crate::models::{Venda, ItemVenda, Pagamento, StatusVenda, FormaPagamento};
use rust_decimal::Decimal;
use rusqlite::params;

pub struct VendaRepository<'a> {
    pool: &'a ConnectionPool,
}

impl<'a> VendaRepository<'a> {
    pub fn new(pool: &'a ConnectionPool) -> Self {
        Self { pool }
    }

    pub fn find_by_id(&self, id: &str) -> CommandResult<Option<Venda>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            r#"
            SELECT id, numero, serie, cliente_id, vendedor_id, caixa_id,
                   subtotal, desconto, acrescimo, total, troco, status,
                   created_at, updated_at
            FROM vendas WHERE id = ?1
            "#,
            [id],
            |row| self.map_venda(row),
        );

        match result {
            Ok(mut venda) => {
                venda.items = self.find_items_by_venda_id(&venda.id)?;
                venda.pagamentos = self.find_pagamentos_by_venda_id(&venda.id)?;
                Ok(Some(venda))
            }
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn find_by_caixa(&self, caixa_id: &str, status: Option<StatusVenda>) -> CommandResult<Vec<Venda>> {
        let conn = self.pool.get()?;

        let query = match status {
            Some(s) => format!(
                "SELECT id, numero, serie, cliente_id, vendedor_id, caixa_id,
                        subtotal, desconto, acrescimo, total, troco, status,
                        created_at, updated_at
                 FROM vendas WHERE caixa_id = ?1 AND status = '{}' ORDER BY created_at DESC",
                s.as_str()
            ),
            None => String::from(
                "SELECT id, numero, serie, cliente_id, vendedor_id, caixa_id,
                        subtotal, desconto, acrescimo, total, troco, status,
                        created_at, updated_at
                 FROM vendas WHERE caixa_id = ?1 ORDER BY created_at DESC"
            ),
        };

        let mut stmt = conn.prepare(&query)?;
        let vendas = stmt
            .query_map([caixa_id], |row| self.map_venda(row))?
            .filter_map(|r| r.ok())
            .collect();

        Ok(vendas)
    }

    pub fn create(&self, venda: &Venda) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            INSERT INTO vendas (id, numero, serie, cliente_id, vendedor_id, caixa_id,
                                subtotal, desconto, acrescimo, total, troco, status)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
            "#,
            params![
                &venda.id,
                venda.numero,
                &venda.serie,
                &venda.cliente_id,
                &venda.vendedor_id,
                &venda.caixa_id,
                venda.subtotal.to_string(),
                venda.desconto.to_string(),
                venda.acrescimo.to_string(),
                venda.total.to_string(),
                venda.troco.to_string(),
                venda.status.as_str(),
            ],
        )?;

        // Insert items
        for item in &venda.items {
            self.create_item(&venda.id, item)?;
        }

        Ok(())
    }

    pub fn create_item(&self, venda_id: &str, item: &ItemVenda) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            INSERT INTO itens_venda (id, venda_id, produto_id, descricao, quantidade,
                                     valor_unitario, desconto, valor_total, cfop, cst)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
            "#,
            params![
                &item.id,
                venda_id,
                &item.produto_id,
                &item.descricao,
                item.quantidade,
                item.valor_unitario.to_string(),
                item.desconto.to_string(),
                item.valor_total.to_string(),
                &item.cfop,
                &item.cst,
            ],
        )?;

        Ok(())
    }

    pub fn add_pagamento(&self, venda_id: &str, pagamento: &Pagamento) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            INSERT INTO pagamentos (id, venda_id, forma, valor, parcelas, bandeira, nsu, autorizacao)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
            "#,
            params![
                &pagamento.id,
                venda_id,
                pagamento.forma.as_str(),
                pagamento.valor.to_string(),
                pagamento.parcelas,
                &pagamento.bandeira,
                &pagamento.nsu,
                &pagamento.autorizacao,
            ],
        )?;

        Ok(())
    }

    pub fn update_status(&self, id: &str, status: StatusVenda) -> CommandResult<()> {
        let conn = self.pool.get()?;

        let rows = conn.execute(
            "UPDATE vendas SET status = ?1, updated_at = datetime('now') WHERE id = ?2",
            params![status.as_str(), id],
        )?;

        if rows == 0 {
            return Err(AppError::NaoEncontrado(format!("Venda {}", id)));
        }

        Ok(())
    }

    pub fn update_totals(&self, id: &str, desconto: Decimal, acrescimo: Decimal, total: Decimal, troco: Decimal) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            UPDATE vendas
            SET desconto = ?1, acrescimo = ?2, total = ?3, troco = ?4, updated_at = datetime('now')
            WHERE id = ?5
            "#,
            params![
                desconto.to_string(),
                acrescimo.to_string(),
                total.to_string(),
                troco.to_string(),
                id,
            ],
        )?;

        Ok(())
    }

    pub fn get_next_numero(&self) -> CommandResult<i64> {
        let conn = self.pool.get()?;

        let numero: i64 = conn
            .query_row("SELECT COALESCE(MAX(numero), 0) + 1 FROM vendas", [], |row| row.get(0))
            .unwrap_or(1);

        Ok(numero)
    }

    fn find_items_by_venda_id(&self, venda_id: &str) -> CommandResult<Vec<ItemVenda>> {
        let conn = self.pool.get()?;

        let mut stmt = conn.prepare(
            r#"
            SELECT id, produto_id, descricao, quantidade, valor_unitario,
                   desconto, valor_total, cfop, cst
            FROM itens_venda WHERE venda_id = ?1
            "#,
        )?;

        let items = stmt
            .query_map([venda_id], |row| {
                Ok(ItemVenda {
                    id: row.get(0)?,
                    produto_id: row.get(1)?,
                    descricao: row.get(2)?,
                    quantidade: row.get(3)?,
                    valor_unitario: row.get::<_, String>(4)?.parse().unwrap_or(Decimal::ZERO),
                    desconto: row.get::<_, String>(5)?.parse().unwrap_or(Decimal::ZERO),
                    valor_total: row.get::<_, String>(6)?.parse().unwrap_or(Decimal::ZERO),
                    cfop: row.get(7)?,
                    cst: row.get(8)?,
                })
            })?
            .filter_map(|r| r.ok())
            .collect();

        Ok(items)
    }

    fn find_pagamentos_by_venda_id(&self, venda_id: &str) -> CommandResult<Vec<Pagamento>> {
        let conn = self.pool.get()?;

        let mut stmt = conn.prepare(
            r#"
            SELECT id, forma, valor, parcelas, bandeira, nsu, autorizacao
            FROM pagamentos WHERE venda_id = ?1
            "#,
        )?;

        let pagamentos = stmt
            .query_map([venda_id], |row| {
                let forma_str: String = row.get(1)?;
                let forma = match forma_str.as_str() {
                    "dinheiro" => FormaPagamento::Dinheiro,
                    "pix" => FormaPagamento::Pix,
                    "debito" => FormaPagamento::Debito,
                    "credito_vista" => FormaPagamento::CreditoVista,
                    "credito_parcelado" => FormaPagamento::CreditoParcelado,
                    "voucher" => FormaPagamento::Voucher,
                    "convenio" => FormaPagamento::Convenio,
                    _ => FormaPagamento::Dinheiro,
                };

                Ok(Pagamento {
                    id: row.get(0)?,
                    forma,
                    valor: row.get::<_, String>(2)?.parse().unwrap_or(Decimal::ZERO),
                    parcelas: row.get(3)?,
                    bandeira: row.get(4)?,
                    nsu: row.get(5)?,
                    autorizacao: row.get(6)?,
                })
            })?
            .filter_map(|r| r.ok())
            .collect();

        Ok(pagamentos)
    }

    fn map_venda(&self, row: &rusqlite::Row) -> rusqlite::Result<Venda> {
        let status_str: String = row.get(11)?;
        let status = match status_str.as_str() {
            "aberta" => StatusVenda::Aberta,
            "finalizada" => StatusVenda::Finalizada,
            "cancelada" => StatusVenda::Cancelada,
            _ => StatusVenda::Aberta,
        };

        Ok(Venda {
            id: row.get(0)?,
            numero: row.get(1)?,
            serie: row.get(2)?,
            cliente_id: row.get(3)?,
            vendedor_id: row.get(4)?,
            caixa_id: row.get(5)?,
            subtotal: row.get::<_, String>(6)?.parse().unwrap_or(Decimal::ZERO),
            desconto: row.get::<_, String>(7)?.parse().unwrap_or(Decimal::ZERO),
            acrescimo: row.get::<_, String>(8)?.parse().unwrap_or(Decimal::ZERO),
            total: row.get::<_, String>(9)?.parse().unwrap_or(Decimal::ZERO),
            troco: row.get::<_, String>(10)?.parse().unwrap_or(Decimal::ZERO),
            status,
            items: vec![],
            pagamentos: vec![],
            created_at: row.get(12)?,
            updated_at: row.get(13)?,
        })
    }
}

// Note: as_str() implementations for StatusVenda and FormaPagamento
// are defined in src/models/venda.rs
