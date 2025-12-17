//! Produto repository

use crate::database::ConnectionPool;
use crate::error::{AppError, CommandResult};
use crate::models::{Produto, TipoProduto};
use rust_decimal::Decimal;

pub struct ProdutoRepository<'a> {
    pool: &'a ConnectionPool,
}

impl<'a> ProdutoRepository<'a> {
    pub fn new(pool: &'a ConnectionPool) -> Self {
        Self { pool }
    }

    pub fn find_by_id(&self, id: &str) -> CommandResult<Option<Produto>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            r#"
            SELECT id, codigo, descricao, tipo, unidade, ncm, cest,
                   preco_compra, preco_venda, margem_lucro, estoque_minimo, estoque_atual,
                   ativo, tipo_combustivel, codigo_anp, aliquota_icms, aliquota_pis, aliquota_cofins
            FROM produtos WHERE id = ?1
            "#,
            [id],
            |row| self.map_produto(row),
        );

        match result {
            Ok(produto) => Ok(Some(produto)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn find_by_codigo(&self, codigo: &str) -> CommandResult<Option<Produto>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            r#"
            SELECT id, codigo, descricao, tipo, unidade, ncm, cest,
                   preco_compra, preco_venda, margem_lucro, estoque_minimo, estoque_atual,
                   ativo, tipo_combustivel, codigo_anp, aliquota_icms, aliquota_pis, aliquota_cofins
            FROM produtos WHERE codigo = ?1 AND ativo = 1
            "#,
            [codigo],
            |row| self.map_produto(row),
        );

        match result {
            Ok(produto) => Ok(Some(produto)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn search(&self, termo: &str, limit: i64) -> CommandResult<Vec<Produto>> {
        let conn = self.pool.get()?;

        let termo_like = format!("%{}%", termo);
        let mut stmt = conn.prepare(
            r#"
            SELECT id, codigo, descricao, tipo, unidade, ncm, cest,
                   preco_compra, preco_venda, margem_lucro, estoque_minimo, estoque_atual,
                   ativo, tipo_combustivel, codigo_anp, aliquota_icms, aliquota_pis, aliquota_cofins
            FROM produtos
            WHERE (codigo LIKE ?1 OR descricao LIKE ?1) AND ativo = 1
            ORDER BY descricao
            LIMIT ?2
            "#,
        )?;

        let produtos = stmt
            .query_map([&termo_like, &limit.to_string()], |row| self.map_produto(row))?
            .filter_map(|r| r.ok())
            .collect();

        Ok(produtos)
    }

    pub fn update_estoque(&self, id: &str, quantidade: f64) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            "UPDATE produtos SET estoque_atual = estoque_atual + ?1, updated_at = datetime('now') WHERE id = ?2",
            rusqlite::params![quantidade, id],
        )?;

        Ok(())
    }

    pub fn verificar_estoque(&self, id: &str, quantidade: f64) -> CommandResult<bool> {
        let conn = self.pool.get()?;

        let estoque: f64 = conn.query_row(
            "SELECT estoque_atual FROM produtos WHERE id = ?1",
            [id],
            |row| row.get(0),
        )?;

        Ok(estoque >= quantidade)
    }

    fn map_produto(&self, row: &rusqlite::Row) -> rusqlite::Result<Produto> {
        let tipo_str: String = row.get(3)?;
        let tipo = match tipo_str.as_str() {
            "combustivel" => TipoProduto::Combustivel,
            "lubrificante" => TipoProduto::Lubrificante,
            "aditivo" => TipoProduto::Aditivo,
            "filtro" => TipoProduto::Filtro,
            _ => TipoProduto::Outros,
        };

        Ok(Produto {
            id: row.get(0)?,
            codigo: row.get(1)?,
            descricao: row.get(2)?,
            tipo,
            unidade: row.get(4)?,
            ncm: row.get(5)?,
            cest: row.get(6)?,
            preco_compra: row.get::<_, String>(7)?.parse().unwrap_or(Decimal::ZERO),
            preco_venda: row.get::<_, String>(8)?.parse().unwrap_or(Decimal::ZERO),
            margem_lucro: row.get::<_, String>(9)?.parse().unwrap_or(Decimal::ZERO),
            estoque_minimo: row.get(10)?,
            estoque_atual: row.get(11)?,
            ativo: row.get(12)?,
            tipo_combustivel: None, // TODO: parse
            codigo_anp: row.get(14)?,
            aliquota_icms: row.get::<_, Option<String>>(15)?.and_then(|s| s.parse().ok()),
            aliquota_pis: row.get::<_, Option<String>>(16)?.and_then(|s| s.parse().ok()),
            aliquota_cofins: row.get::<_, Option<String>>(17)?.and_then(|s| s.parse().ok()),
        })
    }
}
