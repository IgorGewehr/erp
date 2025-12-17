//! Authentication commands

use crate::database::DbPool;
use crate::models::{ApiResponse, Usuario, LoginInput, LoginResponse, ChangePasswordInput, UserRole};
use tauri::State;

#[tauri::command]
pub async fn login(
    pool: State<'_, DbPool>,
    input: LoginInput,
) -> Result<ApiResponse<LoginResponse>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let result: Result<(String, String, String, String, String, bool, Option<String>), _> = conn.query_row(
        "SELECT id, nome, email, cpf, role, ativo, senha_hash FROM usuarios WHERE (email = ?1 OR cpf = ?1) AND ativo = 1",
        [&input.usuario],
        |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?, row.get(4)?, row.get(5)?, row.get(6)?)),
    );

    match result {
        Ok((id, nome, email, cpf, role_str, ativo, _senha_hash)) => {
            // TODO: Verify password with argon2

            // Update last access
            let _ = conn.execute(
                "UPDATE usuarios SET ultimo_acesso = datetime('now') WHERE id = ?1",
                [&id],
            );

            let role = UserRole::from_str(&role_str).unwrap_or(UserRole::Caixa);

            let usuario = Usuario {
                id: id.clone(),
                nome,
                email: Some(email),
                cpf: Some(cpf),
                role,
                ativo,
                ultimo_acesso: Some(chrono::Utc::now().to_rfc3339()),
                created_at: String::new(),
            };

            // Generate simple session token (in production, use JWT)
            let token = format!("session_{}", uuid::Uuid::new_v4());

            Ok(ApiResponse::success(LoginResponse { usuario, token }))
        }
        Err(_) => Ok(ApiResponse::error("AUTH_FAILED", "Usuário ou senha inválidos")),
    }
}

#[tauri::command]
pub async fn logout() -> Result<ApiResponse<()>, String> {
    // Clear session (in a real app, invalidate token)
    Ok(ApiResponse::success(()))
}

#[tauri::command]
pub async fn get_current_user(
    pool: State<'_, DbPool>,
    user_id: String,
) -> Result<ApiResponse<Usuario>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    let result = conn.query_row(
        "SELECT id, nome, email, cpf, role, ativo, ultimo_acesso, created_at FROM usuarios WHERE id = ?1",
        [&user_id],
        |row| {
            Ok(Usuario {
                id: row.get(0)?,
                nome: row.get(1)?,
                email: row.get(2)?,
                cpf: row.get(3)?,
                role: UserRole::from_str(&row.get::<_, String>(4)?).unwrap_or(UserRole::Caixa),
                ativo: row.get(5)?,
                ultimo_acesso: row.get(6)?,
                created_at: row.get(7)?,
            })
        },
    );

    match result {
        Ok(usuario) => Ok(ApiResponse::success(usuario)),
        Err(_) => Ok(ApiResponse::error("USER_NOT_FOUND", "Usuário não encontrado")),
    }
}

#[tauri::command]
pub async fn change_password(
    pool: State<'_, DbPool>,
    user_id: String,
    input: ChangePasswordInput,
) -> Result<ApiResponse<()>, String> {
    let conn = pool.0.get().map_err(|e| e.to_string())?;

    // TODO: Verify current password and hash new password with argon2
    let _ = conn.execute(
        "UPDATE usuarios SET senha_hash = ?1, updated_at = datetime('now') WHERE id = ?2",
        [&input.nova_senha, &user_id], // In production, hash the password
    );

    Ok(ApiResponse::success(()))
}
