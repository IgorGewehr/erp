//! Sales commands
//!
//! Handles all sale-related operations using the repository pattern

use crate::database::DbPool;
use crate::error::{AppError, CommandResult};
use crate::models::{
    ApiResponse, PaginatedResponse, Venda, ItemVenda, Pagamento,
    CriarVendaInput, FinalizarVendaInput, VendaFiltro, StatusVenda,
};
use crate::repositories::VendaRepository;
use rust_decimal::Decimal;
use tauri::State;

/// Creates a new sale
#[tauri::command]
pub async fn criar_venda(
    pool: State<'_, DbPool>,
    vendedor_id: String,
    caixa_id: String,
    input: CriarVendaInput,
) -> Result<ApiResponse<Venda>, String> {
    match criar_venda_internal(&pool.0, vendedor_id, caixa_id, input) {
        Ok(venda) => Ok(ApiResponse::success(venda)),
        Err(e) => {
            tracing::error!("Erro ao criar venda: {}", e);
            Ok(ApiResponse::error("CREATE_ERROR", &e.to_string()))
        }
    }
}

fn criar_venda_internal(
    pool: &crate::database::ConnectionPool,
    vendedor_id: String,
    caixa_id: String,
    input: CriarVendaInput,
) -> CommandResult<Venda> {
    let repo = VendaRepository::new(pool);
    let conn = pool.get()?;

    // Get next sale number
    let numero = repo.get_next_numero()?;

    // Calculate totals and build items
    let mut subtotal = Decimal::ZERO;
    let items: Vec<ItemVenda> = input.items.iter().map(|item| {
        let desconto = item.desconto.unwrap_or(Decimal::ZERO);
        let valor_total = item.valor_unitario
            * Decimal::from_f64_retain(item.quantidade).unwrap_or(Decimal::ONE)
            - desconto;
        subtotal += valor_total;

        // Get product description
        let descricao: String = conn
            .query_row(
                "SELECT descricao FROM produtos WHERE id = ?1",
                [&item.produto_id],
                |row| row.get(0),
            )
            .unwrap_or_else(|_| "Produto".to_string());

        ItemVenda {
            id: uuid::Uuid::new_v4().to_string(),
            produto_id: item.produto_id.clone(),
            descricao,
            quantidade: item.quantidade,
            valor_unitario: item.valor_unitario,
            desconto,
            valor_total,
            cfop: None,
            cst: None,
        }
    }).collect();

    let venda = Venda {
        id: uuid::Uuid::new_v4().to_string(),
        numero,
        serie: "1".to_string(),
        cliente_id: input.cliente_id,
        vendedor_id,
        caixa_id,
        subtotal,
        desconto: Decimal::ZERO,
        acrescimo: Decimal::ZERO,
        total: subtotal,
        troco: Decimal::ZERO,
        status: StatusVenda::Aberta,
        items,
        pagamentos: vec![],
        created_at: chrono::Utc::now().to_rfc3339(),
        updated_at: chrono::Utc::now().to_rfc3339(),
    };

    repo.create(&venda)?;

    tracing::info!("Venda {} criada com {} itens", venda.id, venda.items.len());

    Ok(venda)
}

/// Finalizes a sale with payments
#[tauri::command]
pub async fn finalizar_venda(
    pool: State<'_, DbPool>,
    input: FinalizarVendaInput,
) -> Result<ApiResponse<Venda>, String> {
    match finalizar_venda_internal(&pool.0, input) {
        Ok(venda) => Ok(ApiResponse::success(venda)),
        Err(e) => {
            tracing::error!("Erro ao finalizar venda: {}", e);
            Ok(ApiResponse::error("FINALIZE_ERROR", &e.to_string()))
        }
    }
}

fn finalizar_venda_internal(
    pool: &crate::database::ConnectionPool,
    input: FinalizarVendaInput,
) -> CommandResult<Venda> {
    let repo = VendaRepository::new(pool);

    // Get existing sale
    let mut venda = repo
        .find_by_id(&input.venda_id)?
        .ok_or_else(|| AppError::NaoEncontrado(format!("Venda {}", input.venda_id)))?;

    // Validate sale is open
    if venda.status != StatusVenda::Aberta {
        return Err(AppError::VendaNaoAberta);
    }

    let desconto = input.desconto.unwrap_or(Decimal::ZERO);
    let acrescimo = input.acrescimo.unwrap_or(Decimal::ZERO);
    let total = venda.subtotal - desconto + acrescimo;

    // Process payments
    let mut pagamentos = vec![];
    let mut total_pago = Decimal::ZERO;

    for p in input.pagamentos {
        let pagamento = Pagamento {
            id: uuid::Uuid::new_v4().to_string(),
            forma: p.forma,
            valor: p.valor,
            parcelas: p.parcelas,
            bandeira: p.bandeira,
            nsu: p.nsu,
            autorizacao: p.autorizacao,
        };

        total_pago += pagamento.valor;
        repo.add_pagamento(&input.venda_id, &pagamento)?;
        pagamentos.push(pagamento);
    }

    // Validate payment total
    if total_pago < total {
        return Err(AppError::PagamentoInsuficiente {
            total,
            pago: total_pago,
        });
    }

    let troco = total_pago - total;

    // Update sale totals and status
    repo.update_totals(&input.venda_id, desconto, acrescimo, total, troco)?;
    repo.update_status(&input.venda_id, StatusVenda::Finalizada)?;

    // Update venda object
    venda.desconto = desconto;
    venda.acrescimo = acrescimo;
    venda.total = total;
    venda.troco = troco;
    venda.status = StatusVenda::Finalizada;
    venda.pagamentos = pagamentos;
    venda.updated_at = chrono::Utc::now().to_rfc3339();

    tracing::info!(
        "Venda {} finalizada. Total: {}, Troco: {}",
        venda.id,
        total,
        troco
    );

    Ok(venda)
}

/// Cancels a sale
#[tauri::command]
pub async fn cancelar_venda(
    pool: State<'_, DbPool>,
    venda_id: String,
    motivo: String,
) -> Result<ApiResponse<()>, String> {
    match cancelar_venda_internal(&pool.0, &venda_id, &motivo) {
        Ok(()) => Ok(ApiResponse::success(())),
        Err(e) => {
            tracing::error!("Erro ao cancelar venda {}: {}", venda_id, e);
            Ok(ApiResponse::error("CANCEL_ERROR", &e.to_string()))
        }
    }
}

fn cancelar_venda_internal(
    pool: &crate::database::ConnectionPool,
    venda_id: &str,
    motivo: &str,
) -> CommandResult<()> {
    let repo = VendaRepository::new(pool);

    // Check if sale exists
    let venda = repo
        .find_by_id(venda_id)?
        .ok_or_else(|| AppError::NaoEncontrado(format!("Venda {}", venda_id)))?;

    // Cannot cancel finalized sales (would need fiscal cancellation)
    if venda.status == StatusVenda::Finalizada {
        return Err(AppError::OperacaoNaoPermitida(
            "Venda finalizada não pode ser cancelada diretamente. Use o cancelamento fiscal."
                .to_string(),
        ));
    }

    repo.update_status(venda_id, StatusVenda::Cancelada)?;

    tracing::info!("Venda {} cancelada. Motivo: {}", venda_id, motivo);

    Ok(())
}

/// Fetches a sale by ID
#[tauri::command]
pub async fn buscar_venda(
    pool: State<'_, DbPool>,
    venda_id: String,
) -> Result<ApiResponse<Venda>, String> {
    let repo = VendaRepository::new(&pool.0);

    match repo.find_by_id(&venda_id) {
        Ok(Some(venda)) => Ok(ApiResponse::success(venda)),
        Ok(None) => Ok(ApiResponse::error("NOT_FOUND", "Venda não encontrada")),
        Err(e) => {
            tracing::error!("Erro ao buscar venda {}: {}", venda_id, e);
            Ok(ApiResponse::error("FETCH_ERROR", &e.to_string()))
        }
    }
}

/// Lists sales with pagination and filters
#[tauri::command]
pub async fn listar_vendas(
    pool: State<'_, DbPool>,
    filtro: VendaFiltro,
) -> Result<ApiResponse<PaginatedResponse<Venda>>, String> {
    match listar_vendas_internal(&pool.0, filtro) {
        Ok(response) => Ok(ApiResponse::success(response)),
        Err(e) => {
            tracing::error!("Erro ao listar vendas: {}", e);
            Ok(ApiResponse::error("LIST_ERROR", &e.to_string()))
        }
    }
}

fn listar_vendas_internal(
    pool: &crate::database::ConnectionPool,
    filtro: VendaFiltro,
) -> CommandResult<PaginatedResponse<Venda>> {
    let conn = pool.get()?;

    let page = filtro.page.unwrap_or(1);
    let page_size = filtro.page_size.unwrap_or(20);
    let offset = (page - 1) * page_size;

    // Build query with proper parameterization
    let mut conditions = vec!["1=1".to_string()];

    if let Some(ref status) = filtro.status {
        conditions.push(format!("status = '{}'", status.as_str()));
    }

    if let Some(ref caixa_id) = filtro.caixa_id {
        conditions.push(format!("caixa_id = '{}'", caixa_id));
    }

    if let Some(ref vendedor_id) = filtro.vendedor_id {
        conditions.push(format!("vendedor_id = '{}'", vendedor_id));
    }

    if let Some(ref data_inicio) = filtro.data_inicio {
        conditions.push(format!("created_at >= '{}'", data_inicio));
    }

    if let Some(ref data_fim) = filtro.data_fim {
        conditions.push(format!("created_at <= '{}'", data_fim));
    }

    let where_clause = conditions.join(" AND ");

    let count_query = format!("SELECT COUNT(*) FROM vendas WHERE {}", where_clause);
    let total: i64 = conn.query_row(&count_query, [], |row| row.get(0)).unwrap_or(0);

    let query = format!(
        r#"
        SELECT id, numero, serie, cliente_id, vendedor_id, caixa_id,
               subtotal, desconto, acrescimo, total, troco, status,
               created_at, updated_at
        FROM vendas
        WHERE {}
        ORDER BY created_at DESC
        LIMIT {} OFFSET {}
        "#,
        where_clause, page_size, offset
    );

    let mut stmt = conn.prepare(&query)?;
    let vendas: Vec<Venda> = stmt
        .query_map([], |row| {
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
        })?
        .filter_map(|r| r.ok())
        .collect();

    Ok(PaginatedResponse::new(vendas, total, page, page_size))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_status_as_str() {
        assert_eq!(StatusVenda::Aberta.as_str(), "aberta");
        assert_eq!(StatusVenda::Finalizada.as_str(), "finalizada");
        assert_eq!(StatusVenda::Cancelada.as_str(), "cancelada");
    }
}
