//! Product commands

use crate::database::DbPool;
use crate::models::{ApiResponse, PaginatedResponse, Produto, CreateProdutoInput, UpdateProdutoInput, ProdutoFiltro, TipoProduto};
use rust_decimal::Decimal;
use tauri::State;

#[tauri::command]
pub async fn buscar_produto(
    pool: State<'_, DbPool>,
    termo: String,
) -> Result<ApiResponse<Vec<Produto>>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let query = "SELECT id, codigo, descricao, tipo, unidade, ncm, preco_venda, estoque_atual, ativo
                 FROM produtos
                 WHERE (codigo LIKE ?1 OR descricao LIKE ?1) AND ativo = 1
                 LIMIT 20";

    let termo_like = format!("%{}%", termo);
    let mut stmt = conn.prepare(query).map_err(|e| e.to_string())?;
    let produtos: Vec<Produto> = stmt.query_map([&termo_like], |row| {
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
            cest: None,
            preco_compra: Decimal::ZERO,
            preco_venda: row.get::<_, String>(6)?.parse().unwrap_or(Decimal::ZERO),
            margem_lucro: Decimal::ZERO,
            estoque_minimo: 0.0,
            estoque_atual: row.get(7)?,
            ativo: row.get(8)?,
            tipo_combustivel: None,
            codigo_anp: None,
            aliquota_icms: None,
            aliquota_pis: None,
            aliquota_cofins: None,
        })
    }).map_err(|e| e.to_string())?
    .filter_map(|r| r.ok())
    .collect();

    Ok(ApiResponse::success(produtos))
}

#[tauri::command]
pub async fn listar_produtos(
    pool: State<'_, DbPool>,
    filtro: ProdutoFiltro,
) -> Result<ApiResponse<PaginatedResponse<Produto>>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let page = filtro.page.unwrap_or(1);
    let page_size = filtro.page_size.unwrap_or(50);
    let offset = (page - 1) * page_size;

    let total: i64 = conn.query_row("SELECT COUNT(*) FROM produtos", [], |row| row.get(0)).unwrap_or(0);

    let query = format!(
        "SELECT id, codigo, descricao, tipo, unidade, ncm, preco_venda, estoque_atual, ativo
         FROM produtos ORDER BY descricao LIMIT {} OFFSET {}",
        page_size, offset
    );

    let mut stmt = conn.prepare(&query).map_err(|e| e.to_string())?;
    let produtos: Vec<Produto> = stmt.query_map([], |row| {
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
            cest: None,
            preco_compra: Decimal::ZERO,
            preco_venda: row.get::<_, String>(6)?.parse().unwrap_or(Decimal::ZERO),
            margem_lucro: Decimal::ZERO,
            estoque_minimo: 0.0,
            estoque_atual: row.get(7)?,
            ativo: row.get(8)?,
            tipo_combustivel: None,
            codigo_anp: None,
            aliquota_icms: None,
            aliquota_pis: None,
            aliquota_cofins: None,
        })
    }).map_err(|e| e.to_string())?
    .filter_map(|r| r.ok())
    .collect();

    Ok(ApiResponse::success(PaginatedResponse::new(produtos, total, page, page_size)))
}

#[tauri::command]
pub async fn criar_produto(
    pool: State<'_, DbPool>,
    input: CreateProdutoInput,
) -> Result<ApiResponse<Produto>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let id = uuid::Uuid::new_v4().to_string();
    let margem = if input.preco_compra > Decimal::ZERO {
        ((input.preco_venda - input.preco_compra) / input.preco_compra) * Decimal::from(100)
    } else {
        Decimal::ZERO
    };

    conn.execute(
        "INSERT INTO produtos (id, codigo, descricao, tipo, unidade, ncm, cest, preco_compra, preco_venda, margem_lucro, estoque_minimo, tipo_combustivel, codigo_anp, aliquota_icms, aliquota_pis, aliquota_cofins)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)",
        rusqlite::params![
            &id,
            &input.codigo,
            &input.descricao,
            input.tipo.as_str(),
            &input.unidade,
            &input.ncm,
            &input.cest,
            input.preco_compra.to_string(),
            input.preco_venda.to_string(),
            margem.to_string(),
            input.estoque_minimo,
            input.tipo_combustivel.map(|t| t.as_str().to_string()),
            &input.codigo_anp,
            input.aliquota_icms.map(|a| a.to_string()),
            input.aliquota_pis.map(|a| a.to_string()),
            input.aliquota_cofins.map(|a| a.to_string()),
        ],
    ).map_err(|e| e.to_string())?;

    let produto = Produto {
        id,
        codigo: input.codigo,
        descricao: input.descricao,
        tipo: input.tipo,
        unidade: input.unidade,
        ncm: input.ncm,
        cest: input.cest,
        preco_compra: input.preco_compra,
        preco_venda: input.preco_venda,
        margem_lucro: margem,
        estoque_minimo: input.estoque_minimo,
        estoque_atual: 0.0,
        ativo: true,
        tipo_combustivel: input.tipo_combustivel,
        codigo_anp: input.codigo_anp,
        aliquota_icms: input.aliquota_icms,
        aliquota_pis: input.aliquota_pis,
        aliquota_cofins: input.aliquota_cofins,
    };

    Ok(ApiResponse::success(produto))
}

#[tauri::command]
pub async fn atualizar_produto(
    pool: State<'_, DbPool>,
    id: String,
    input: UpdateProdutoInput,
) -> Result<ApiResponse<()>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let mut updates = vec![];
    if let Some(ref descricao) = input.descricao {
        updates.push(format!("descricao = '{}'", descricao));
    }
    if let Some(preco_compra) = input.preco_compra {
        updates.push(format!("preco_compra = '{}'", preco_compra));
    }
    if let Some(preco_venda) = input.preco_venda {
        updates.push(format!("preco_venda = '{}'", preco_venda));
    }
    if let Some(estoque_minimo) = input.estoque_minimo {
        updates.push(format!("estoque_minimo = {}", estoque_minimo));
    }
    if let Some(ativo) = input.ativo {
        updates.push(format!("ativo = {}", if ativo { 1 } else { 0 }));
    }

    if !updates.is_empty() {
        updates.push("updated_at = datetime('now')".to_string());
        let query = format!("UPDATE produtos SET {} WHERE id = ?1", updates.join(", "));
        conn.execute(&query, [&id]).map_err(|e| e.to_string())?;
    }

    Ok(ApiResponse::success(()))
}
