//! Caixa repository

use crate::database::ConnectionPool;
use crate::error::{AppError, CommandResult};
use crate::models::{Caixa, StatusCaixa, MovimentacaoCaixa, TipoMovimentacaoCaixa, ResumoCaixa};
use rust_decimal::Decimal;

pub struct CaixaRepository<'a> {
    pool: &'a ConnectionPool,
}

impl<'a> CaixaRepository<'a> {
    pub fn new(pool: &'a ConnectionPool) -> Self {
        Self { pool }
    }

    pub fn find_aberto_by_operador(&self, operador_id: &str) -> CommandResult<Option<Caixa>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            r#"
            SELECT c.id, c.numero, c.operador_id, u.nome, c.data_abertura,
                   c.data_fechamento, c.valor_abertura, c.valor_fechamento, c.status
            FROM caixas c
            LEFT JOIN usuarios u ON c.operador_id = u.id
            WHERE c.operador_id = ?1 AND c.status = 'aberto'
            ORDER BY c.data_abertura DESC LIMIT 1
            "#,
            [operador_id],
            |row| self.map_caixa(row),
        );

        match result {
            Ok(caixa) => Ok(Some(caixa)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn find_by_id(&self, id: &str) -> CommandResult<Option<Caixa>> {
        let conn = self.pool.get()?;

        let result = conn.query_row(
            r#"
            SELECT c.id, c.numero, c.operador_id, u.nome, c.data_abertura,
                   c.data_fechamento, c.valor_abertura, c.valor_fechamento, c.status
            FROM caixas c
            LEFT JOIN usuarios u ON c.operador_id = u.id
            WHERE c.id = ?1
            "#,
            [id],
            |row| self.map_caixa(row),
        );

        match result {
            Ok(mut caixa) => {
                caixa.resumo = Some(self.calcular_resumo(&caixa.id)?);
                Ok(Some(caixa))
            }
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(AppError::Database(e)),
        }
    }

    pub fn create(&self, caixa: &Caixa) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            INSERT INTO caixas (id, numero, operador_id, data_abertura, valor_abertura, status)
            VALUES (?1, ?2, ?3, ?4, ?5, 'aberto')
            "#,
            rusqlite::params![
                &caixa.id,
                caixa.numero,
                &caixa.operador_id,
                &caixa.data_abertura,
                caixa.valor_abertura.to_string(),
            ],
        )?;

        Ok(())
    }

    pub fn fechar(&self, id: &str, valor_fechamento: Decimal) -> CommandResult<()> {
        let conn = self.pool.get()?;

        conn.execute(
            r#"
            UPDATE caixas
            SET data_fechamento = datetime('now'), valor_fechamento = ?1, status = 'fechado', updated_at = datetime('now')
            WHERE id = ?2
            "#,
            rusqlite::params![valor_fechamento.to_string(), id],
        )?;

        Ok(())
    }

    pub fn registrar_movimentacao(&self, mov: &MovimentacaoCaixa) -> CommandResult<()> {
        let conn = self.pool.get()?;

        let tipo_str = match mov.tipo {
            TipoMovimentacaoCaixa::Entrada => "entrada",
            TipoMovimentacaoCaixa::Saida => "saida",
            TipoMovimentacaoCaixa::Sangria => "sangria",
            TipoMovimentacaoCaixa::Suprimento => "suprimento",
        };

        conn.execute(
            r#"
            INSERT INTO movimentacoes_caixa (id, caixa_id, tipo, valor, descricao, usuario_id)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6)
            "#,
            rusqlite::params![
                &mov.id,
                &mov.caixa_id,
                tipo_str,
                mov.valor.to_string(),
                &mov.descricao,
                &mov.usuario_id,
            ],
        )?;

        Ok(())
    }

    pub fn calcular_resumo(&self, caixa_id: &str) -> CommandResult<ResumoCaixa> {
        let conn = self.pool.get()?;

        // Total de vendas
        let (total_vendas, quantidade_vendas): (String, i32) = conn.query_row(
            "SELECT COALESCE(SUM(total), '0'), COUNT(*) FROM vendas WHERE caixa_id = ?1 AND status = 'finalizada'",
            [caixa_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        ).unwrap_or(("0".to_string(), 0));

        // Totais por forma de pagamento
        let get_total_forma = |forma: &str| -> Decimal {
            conn.query_row(
                "SELECT COALESCE(SUM(p.valor), '0') FROM pagamentos p
                 INNER JOIN vendas v ON p.venda_id = v.id
                 WHERE v.caixa_id = ?1 AND v.status = 'finalizada' AND p.forma = ?2",
                [caixa_id, forma],
                |row| row.get::<_, String>(0),
            ).unwrap_or("0".to_string()).parse().unwrap_or(Decimal::ZERO)
        };

        // Sangrias e suprimentos
        let (total_sangrias, total_suprimentos): (String, String) = conn.query_row(
            r#"
            SELECT
                COALESCE(SUM(CASE WHEN tipo = 'sangria' THEN valor ELSE 0 END), '0'),
                COALESCE(SUM(CASE WHEN tipo = 'suprimento' THEN valor ELSE 0 END), '0')
            FROM movimentacoes_caixa WHERE caixa_id = ?1
            "#,
            [caixa_id],
            |row| Ok((row.get(0)?, row.get(1)?)),
        ).unwrap_or(("0".to_string(), "0".to_string()));

        Ok(ResumoCaixa {
            total_vendas: total_vendas.parse().unwrap_or(Decimal::ZERO),
            total_dinheiro: get_total_forma("dinheiro"),
            total_pix: get_total_forma("pix"),
            total_debito: get_total_forma("debito"),
            total_credito: get_total_forma("credito_vista") + get_total_forma("credito_parcelado"),
            total_voucher: get_total_forma("voucher"),
            total_convenio: get_total_forma("convenio"),
            total_sangrias: total_sangrias.parse().unwrap_or(Decimal::ZERO),
            total_suprimentos: total_suprimentos.parse().unwrap_or(Decimal::ZERO),
            quantidade_vendas,
        })
    }

    fn map_caixa(&self, row: &rusqlite::Row) -> rusqlite::Result<Caixa> {
        let status_str: String = row.get(8)?;
        let status = match status_str.as_str() {
            "aberto" => StatusCaixa::Aberto,
            "fechado" => StatusCaixa::Fechado,
            "conferencia" => StatusCaixa::Conferencia,
            _ => StatusCaixa::Aberto,
        };

        Ok(Caixa {
            id: row.get(0)?,
            numero: row.get(1)?,
            operador_id: row.get(2)?,
            operador_nome: row.get(3)?,
            data_abertura: row.get(4)?,
            data_fechamento: row.get(5)?,
            valor_abertura: row.get::<_, String>(6)?.parse().unwrap_or(Decimal::ZERO),
            valor_fechamento: row.get::<_, Option<String>>(7)?.and_then(|s| s.parse().ok()),
            status,
            resumo: None,
        })
    }
}
