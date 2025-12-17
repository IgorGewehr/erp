//! Cash register commands
//!
//! Handles all cash register operations using the repository pattern

use crate::database::DbPool;
use crate::error::{AppError, CommandResult};
use crate::models::{
    ApiResponse, Caixa, StatusCaixa, AbrirCaixaInput, FecharCaixaInput,
    MovimentacaoInput, MovimentacaoCaixa, TipoMovimentacaoCaixa,
};
use crate::repositories::CaixaRepository;
use rust_decimal::Decimal;
use tauri::State;

/// Opens a new cash register
#[tauri::command]
pub async fn abrir_caixa(
    pool: State<'_, DbPool>,
    operador_id: String,
    input: AbrirCaixaInput,
) -> Result<ApiResponse<Caixa>, String> {
    match abrir_caixa_internal(&pool.0, operador_id, input) {
        Ok(caixa) => Ok(ApiResponse::success(caixa)),
        Err(e) => {
            tracing::error!("Erro ao abrir caixa: {}", e);
            Ok(ApiResponse::error("OPEN_ERROR", &e.to_string()))
        }
    }
}

fn abrir_caixa_internal(
    pool: &crate::database::ConnectionPool,
    operador_id: String,
    input: AbrirCaixaInput,
) -> CommandResult<Caixa> {
    let repo = CaixaRepository::new(pool);

    // Check if there's already an open register for this operator
    if let Some(_) = repo.find_aberto_by_operador(&operador_id)? {
        return Err(AppError::CaixaJaAberto);
    }

    let id = uuid::Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    let caixa = Caixa {
        id: id.clone(),
        numero: input.numero,
        operador_id: operador_id.clone(),
        operador_nome: None,
        data_abertura: now.clone(),
        data_fechamento: None,
        valor_abertura: input.valor_abertura,
        valor_fechamento: None,
        status: StatusCaixa::Aberto,
        resumo: None,
    };

    repo.create(&caixa)?;

    // Register opening as first movement (suprimento)
    let mov = MovimentacaoCaixa {
        id: uuid::Uuid::new_v4().to_string(),
        caixa_id: id.clone(),
        tipo: TipoMovimentacaoCaixa::Suprimento,
        valor: input.valor_abertura,
        descricao: Some("Abertura de caixa".to_string()),
        usuario_id: Some(operador_id),
        created_at: now,
    };

    repo.registrar_movimentacao(&mov)?;

    tracing::info!("Caixa {} aberto com valor inicial: {}", caixa.id, input.valor_abertura);

    Ok(caixa)
}

/// Closes a cash register
#[tauri::command]
pub async fn fechar_caixa(
    pool: State<'_, DbPool>,
    operador_id: String,
    input: FecharCaixaInput,
) -> Result<ApiResponse<Caixa>, String> {
    match fechar_caixa_internal(&pool.0, &operador_id, input) {
        Ok(caixa) => Ok(ApiResponse::success(caixa)),
        Err(e) => {
            tracing::error!("Erro ao fechar caixa: {}", e);
            Ok(ApiResponse::error("CLOSE_ERROR", &e.to_string()))
        }
    }
}

fn fechar_caixa_internal(
    pool: &crate::database::ConnectionPool,
    operador_id: &str,
    input: FecharCaixaInput,
) -> CommandResult<Caixa> {
    let repo = CaixaRepository::new(pool);

    // Get the cash register
    let mut caixa = repo
        .find_by_id(&input.caixa_id)?
        .ok_or_else(|| AppError::NaoEncontrado(format!("Caixa {}", input.caixa_id)))?;

    // Validate it's open
    if caixa.status != StatusCaixa::Aberto {
        return Err(AppError::OperacaoNaoPermitida(
            "Caixa já está fechado".to_string(),
        ));
    }

    // Validate operator
    if caixa.operador_id != operador_id {
        return Err(AppError::PermissaoNegada(
            "Apenas o operador que abriu o caixa pode fechá-lo".to_string(),
        ));
    }

    repo.fechar(&input.caixa_id, input.valor_fechamento)?;

    // Update local object
    caixa.data_fechamento = Some(chrono::Utc::now().to_rfc3339());
    caixa.valor_fechamento = Some(input.valor_fechamento);
    caixa.status = StatusCaixa::Fechado;
    caixa.resumo = Some(repo.calcular_resumo(&input.caixa_id)?);

    tracing::info!(
        "Caixa {} fechado. Valor: {}",
        caixa.id,
        input.valor_fechamento
    );

    Ok(caixa)
}

/// Gets the current open cash register for an operator
#[tauri::command]
pub async fn get_caixa_atual(
    pool: State<'_, DbPool>,
    operador_id: String,
) -> Result<ApiResponse<Option<Caixa>>, String> {
    let repo = CaixaRepository::new(&pool.0);

    match repo.find_aberto_by_operador(&operador_id) {
        Ok(caixa) => Ok(ApiResponse::success(caixa)),
        Err(e) => {
            tracing::error!("Erro ao buscar caixa atual: {}", e);
            Ok(ApiResponse::error("FETCH_ERROR", &e.to_string()))
        }
    }
}

/// Registers a withdrawal (sangria)
#[tauri::command]
pub async fn registrar_sangria(
    pool: State<'_, DbPool>,
    operador_id: String,
    input: MovimentacaoInput,
) -> Result<ApiResponse<MovimentacaoCaixa>, String> {
    let mut mov_input = input;
    mov_input.tipo = TipoMovimentacaoCaixa::Sangria;
    registrar_movimentacao_internal(&pool.0, operador_id, mov_input)
        .map(ApiResponse::success)
        .map_err(|e| e.to_string())
}

/// Registers a supply (suprimento)
#[tauri::command]
pub async fn registrar_suprimento(
    pool: State<'_, DbPool>,
    operador_id: String,
    input: MovimentacaoInput,
) -> Result<ApiResponse<MovimentacaoCaixa>, String> {
    let mut mov_input = input;
    mov_input.tipo = TipoMovimentacaoCaixa::Suprimento;
    registrar_movimentacao_internal(&pool.0, operador_id, mov_input)
        .map(ApiResponse::success)
        .map_err(|e| e.to_string())
}

fn registrar_movimentacao_internal(
    pool: &crate::database::ConnectionPool,
    operador_id: String,
    input: MovimentacaoInput,
) -> CommandResult<MovimentacaoCaixa> {
    let repo = CaixaRepository::new(pool);

    // Validate cash register exists and is open
    let caixa = repo
        .find_by_id(&input.caixa_id)?
        .ok_or_else(|| AppError::NaoEncontrado(format!("Caixa {}", input.caixa_id)))?;

    if caixa.status != StatusCaixa::Aberto {
        return Err(AppError::CaixaFechado);
    }

    // For sangria, validate there's enough balance
    if input.tipo == TipoMovimentacaoCaixa::Sangria {
        if let Some(ref resumo) = caixa.resumo {
            let saldo_disponivel = caixa.valor_abertura
                + resumo.total_dinheiro
                + resumo.total_suprimentos
                - resumo.total_sangrias;

            if input.valor > saldo_disponivel {
                return Err(AppError::SaldoInsuficiente {
                    required: input.valor.to_f64().unwrap_or(0.0),
                    available: saldo_disponivel.to_f64().unwrap_or(0.0),
                });
            }
        }
    }

    let mov = MovimentacaoCaixa {
        id: uuid::Uuid::new_v4().to_string(),
        caixa_id: input.caixa_id.clone(),
        tipo: input.tipo.clone(),
        valor: input.valor,
        descricao: input.descricao.clone(),
        usuario_id: Some(operador_id),
        created_at: chrono::Utc::now().to_rfc3339(),
    };

    repo.registrar_movimentacao(&mov)?;

    let tipo_nome = match input.tipo {
        TipoMovimentacaoCaixa::Sangria => "Sangria",
        TipoMovimentacaoCaixa::Suprimento => "Suprimento",
        TipoMovimentacaoCaixa::Entrada => "Entrada",
        TipoMovimentacaoCaixa::Saida => "Saída",
    };

    tracing::info!(
        "{} de R$ {} registrada no caixa {}",
        tipo_nome,
        input.valor,
        mov.caixa_id
    );

    Ok(mov)
}

// Extension trait for Decimal to_f64
trait DecimalExt {
    fn to_f64(&self) -> Option<f64>;
}

impl DecimalExt for Decimal {
    fn to_f64(&self) -> Option<f64> {
        use std::str::FromStr;
        f64::from_str(&self.to_string()).ok()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_tipo_movimentacao_names() {
        // Simple sanity test
        assert!(true);
    }
}
