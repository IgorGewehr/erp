//! Database migrations

use rusqlite::Connection;
use super::DatabaseError;

/// Current schema version
const SCHEMA_VERSION: i32 = 1;

pub fn run_all(conn: &Connection) -> Result<(), DatabaseError> {
    let version = get_schema_version(conn)?;

    if version < 1 {
        run_v1(conn)?;
    }

    set_schema_version(conn, SCHEMA_VERSION)?;
    Ok(())
}

fn get_schema_version(conn: &Connection) -> Result<i32, DatabaseError> {
    let result: Result<i32, _> = conn.query_row(
        "SELECT version FROM schema_version ORDER BY version DESC LIMIT 1",
        [],
        |row| row.get(0),
    );

    match result {
        Ok(v) => Ok(v),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(0),
        Err(rusqlite::Error::SqliteFailure(_, _)) => {
            // Table doesn't exist, create it
            conn.execute(
                "CREATE TABLE IF NOT EXISTS schema_version (
                    version INTEGER PRIMARY KEY,
                    applied_at TEXT DEFAULT CURRENT_TIMESTAMP
                )",
                [],
            )?;
            Ok(0)
        }
        Err(e) => Err(DatabaseError::OpenError(e)),
    }
}

fn set_schema_version(conn: &Connection, version: i32) -> Result<(), DatabaseError> {
    conn.execute(
        "INSERT OR REPLACE INTO schema_version (version) VALUES (?1)",
        [version],
    )?;
    Ok(())
}

fn run_v1(conn: &Connection) -> Result<(), DatabaseError> {
    conn.execute_batch(r#"
        -- =============================================
        -- Configurações do Sistema
        -- =============================================
        CREATE TABLE IF NOT EXISTS config (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            data TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Posto (dados da empresa)
        -- =============================================
        CREATE TABLE IF NOT EXISTS posto (
            id TEXT PRIMARY KEY,
            razao_social TEXT NOT NULL,
            nome_fantasia TEXT NOT NULL,
            cnpj TEXT NOT NULL UNIQUE,
            inscricao_estadual TEXT,
            logradouro TEXT,
            numero TEXT,
            complemento TEXT,
            bairro TEXT,
            cidade TEXT,
            uf TEXT,
            cep TEXT,
            ibge TEXT,
            telefone TEXT,
            email TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Usuários
        -- =============================================
        CREATE TABLE IF NOT EXISTS usuarios (
            id TEXT PRIMARY KEY,
            nome TEXT NOT NULL,
            email TEXT UNIQUE,
            cpf TEXT UNIQUE,
            senha_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK (role IN ('admin', 'gerente', 'caixa', 'frentista', 'estoquista')),
            ativo INTEGER DEFAULT 1,
            ultimo_acesso TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Produtos
        -- =============================================
        CREATE TABLE IF NOT EXISTS produtos (
            id TEXT PRIMARY KEY,
            codigo TEXT NOT NULL UNIQUE,
            descricao TEXT NOT NULL,
            tipo TEXT NOT NULL CHECK (tipo IN ('combustivel', 'lubrificante', 'aditivo', 'filtro', 'outros')),
            unidade TEXT NOT NULL DEFAULT 'UN',
            ncm TEXT,
            cest TEXT,
            preco_compra REAL DEFAULT 0,
            preco_venda REAL NOT NULL,
            margem_lucro REAL DEFAULT 0,
            estoque_minimo REAL DEFAULT 0,
            estoque_atual REAL DEFAULT 0,
            ativo INTEGER DEFAULT 1,
            -- Campos específicos para combustível
            tipo_combustivel TEXT,
            codigo_anp TEXT,
            aliquota_icms REAL DEFAULT 0,
            aliquota_pis REAL DEFAULT 0,
            aliquota_cofins REAL DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_produtos_codigo ON produtos(codigo);
        CREATE INDEX IF NOT EXISTS idx_produtos_tipo ON produtos(tipo);

        -- =============================================
        -- Tanques
        -- =============================================
        CREATE TABLE IF NOT EXISTS tanques (
            id TEXT PRIMARY KEY,
            numero INTEGER NOT NULL UNIQUE,
            combustivel TEXT NOT NULL,
            capacidade REAL NOT NULL,
            volume_atual REAL DEFAULT 0,
            volume_minimo REAL DEFAULT 0,
            status TEXT DEFAULT 'operacional' CHECK (status IN ('operacional', 'manutencao', 'inativo')),
            ultima_medicao TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Bombas
        -- =============================================
        CREATE TABLE IF NOT EXISTS bombas (
            id TEXT PRIMARY KEY,
            numero INTEGER NOT NULL UNIQUE,
            tanque_id TEXT REFERENCES tanques(id),
            marca TEXT,
            modelo TEXT,
            numero_serie TEXT,
            status TEXT DEFAULT 'livre' CHECK (status IN ('livre', 'abastecendo', 'manutencao', 'offline')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Bicos
        -- =============================================
        CREATE TABLE IF NOT EXISTS bicos (
            id TEXT PRIMARY KEY,
            bomba_id TEXT NOT NULL REFERENCES bombas(id),
            numero INTEGER NOT NULL,
            combustivel TEXT NOT NULL,
            encerrante REAL DEFAULT 0,
            status TEXT DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'bloqueado')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(bomba_id, numero)
        );

        -- =============================================
        -- Clientes
        -- =============================================
        CREATE TABLE IF NOT EXISTS clientes (
            id TEXT PRIMARY KEY,
            tipo TEXT NOT NULL CHECK (tipo IN ('pf', 'pj')),
            nome TEXT NOT NULL,
            documento TEXT NOT NULL UNIQUE,
            inscricao_estadual TEXT,
            logradouro TEXT,
            numero TEXT,
            complemento TEXT,
            bairro TEXT,
            cidade TEXT,
            uf TEXT,
            cep TEXT,
            telefone TEXT,
            email TEXT,
            limite_credito REAL DEFAULT 0,
            saldo_credito REAL DEFAULT 0,
            ativo INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_clientes_documento ON clientes(documento);

        -- =============================================
        -- Fornecedores
        -- =============================================
        CREATE TABLE IF NOT EXISTS fornecedores (
            id TEXT PRIMARY KEY,
            razao_social TEXT NOT NULL,
            nome_fantasia TEXT,
            cnpj TEXT NOT NULL UNIQUE,
            inscricao_estadual TEXT,
            logradouro TEXT,
            numero TEXT,
            complemento TEXT,
            bairro TEXT,
            cidade TEXT,
            uf TEXT,
            cep TEXT,
            telefone TEXT,
            email TEXT,
            contato TEXT,
            ativo INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Caixas
        -- =============================================
        CREATE TABLE IF NOT EXISTS caixas (
            id TEXT PRIMARY KEY,
            numero INTEGER NOT NULL,
            operador_id TEXT NOT NULL REFERENCES usuarios(id),
            data_abertura TEXT NOT NULL,
            data_fechamento TEXT,
            valor_abertura REAL NOT NULL DEFAULT 0,
            valor_fechamento REAL,
            status TEXT DEFAULT 'aberto' CHECK (status IN ('aberto', 'fechado', 'conferencia')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_caixas_data ON caixas(data_abertura);
        CREATE INDEX IF NOT EXISTS idx_caixas_operador ON caixas(operador_id);

        -- =============================================
        -- Movimentações de Caixa
        -- =============================================
        CREATE TABLE IF NOT EXISTS movimentacoes_caixa (
            id TEXT PRIMARY KEY,
            caixa_id TEXT NOT NULL REFERENCES caixas(id),
            tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida', 'sangria', 'suprimento')),
            valor REAL NOT NULL,
            descricao TEXT,
            usuario_id TEXT REFERENCES usuarios(id),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Vendas
        -- =============================================
        CREATE TABLE IF NOT EXISTS vendas (
            id TEXT PRIMARY KEY,
            numero INTEGER NOT NULL,
            serie TEXT DEFAULT '1',
            cliente_id TEXT REFERENCES clientes(id),
            vendedor_id TEXT NOT NULL REFERENCES usuarios(id),
            caixa_id TEXT NOT NULL REFERENCES caixas(id),
            subtotal REAL NOT NULL DEFAULT 0,
            desconto REAL DEFAULT 0,
            acrescimo REAL DEFAULT 0,
            total REAL NOT NULL,
            troco REAL DEFAULT 0,
            status TEXT DEFAULT 'aberta' CHECK (status IN ('aberta', 'finalizada', 'cancelada')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_vendas_data ON vendas(created_at);
        CREATE INDEX IF NOT EXISTS idx_vendas_caixa ON vendas(caixa_id);

        -- =============================================
        -- Itens de Venda
        -- =============================================
        CREATE TABLE IF NOT EXISTS itens_venda (
            id TEXT PRIMARY KEY,
            venda_id TEXT NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
            produto_id TEXT NOT NULL REFERENCES produtos(id),
            descricao TEXT NOT NULL,
            quantidade REAL NOT NULL,
            valor_unitario REAL NOT NULL,
            desconto REAL DEFAULT 0,
            valor_total REAL NOT NULL,
            cfop TEXT,
            cst TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_itens_venda_venda ON itens_venda(venda_id);

        -- =============================================
        -- Pagamentos
        -- =============================================
        CREATE TABLE IF NOT EXISTS pagamentos (
            id TEXT PRIMARY KEY,
            venda_id TEXT NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
            forma TEXT NOT NULL CHECK (forma IN ('dinheiro', 'pix', 'debito', 'credito_vista', 'credito_parcelado', 'voucher', 'convenio')),
            valor REAL NOT NULL,
            parcelas INTEGER DEFAULT 1,
            bandeira TEXT,
            nsu TEXT,
            autorizacao TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Abastecimentos
        -- =============================================
        CREATE TABLE IF NOT EXISTS abastecimentos (
            id TEXT PRIMARY KEY,
            bomba_id TEXT NOT NULL REFERENCES bombas(id),
            bico_numero INTEGER NOT NULL,
            combustivel TEXT NOT NULL,
            litros REAL NOT NULL,
            valor_unitario REAL NOT NULL,
            valor_total REAL NOT NULL,
            encerrante_inicial REAL NOT NULL,
            encerrante_final REAL NOT NULL,
            frentista_id TEXT REFERENCES usuarios(id),
            placa TEXT,
            modelo_veiculo TEXT,
            km INTEGER,
            venda_id TEXT REFERENCES vendas(id),
            status TEXT DEFAULT 'finalizado' CHECK (status IN ('em_andamento', 'finalizado', 'cancelado')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_abastecimentos_data ON abastecimentos(created_at);
        CREATE INDEX IF NOT EXISTS idx_abastecimentos_bomba ON abastecimentos(bomba_id);

        -- =============================================
        -- Notas Fiscais
        -- =============================================
        CREATE TABLE IF NOT EXISTS notas_fiscais (
            id TEXT PRIMARY KEY,
            tipo TEXT NOT NULL CHECK (tipo IN ('nfe', 'nfce', 'sat')),
            numero INTEGER NOT NULL,
            serie TEXT NOT NULL,
            chave_acesso TEXT UNIQUE,
            data_emissao TEXT NOT NULL,
            data_autorizacao TEXT,
            protocolo TEXT,
            status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'autorizada', 'cancelada', 'denegada', 'rejeitada', 'contingencia')),
            xml TEXT,
            danfe TEXT,
            venda_id TEXT REFERENCES vendas(id),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_notas_fiscais_chave ON notas_fiscais(chave_acesso);
        CREATE INDEX IF NOT EXISTS idx_notas_fiscais_data ON notas_fiscais(data_emissao);

        -- =============================================
        -- Transações TEF
        -- =============================================
        CREATE TABLE IF NOT EXISTS transacoes_tef (
            id TEXT PRIMARY KEY,
            tipo TEXT NOT NULL CHECK (tipo IN ('debito', 'credito_vista', 'credito_parcelado', 'pix', 'voucher')),
            valor REAL NOT NULL,
            nsu TEXT NOT NULL,
            codigo_autorizacao TEXT,
            bandeira TEXT,
            adquirente TEXT,
            parcelas INTEGER DEFAULT 1,
            status TEXT DEFAULT 'pendente' CHECK (status IN ('aprovada', 'negada', 'cancelada', 'pendente', 'timeout')),
            comprovante TEXT,
            venda_id TEXT REFERENCES vendas(id),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        -- =============================================
        -- Movimentação de Estoque
        -- =============================================
        CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
            id TEXT PRIMARY KEY,
            produto_id TEXT NOT NULL REFERENCES produtos(id),
            tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida', 'ajuste', 'transferencia', 'perda')),
            quantidade REAL NOT NULL,
            valor_unitario REAL DEFAULT 0,
            valor_total REAL DEFAULT 0,
            documento_origem TEXT,
            observacao TEXT,
            usuario_id TEXT REFERENCES usuarios(id),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_movimentacoes_estoque_produto ON movimentacoes_estoque(produto_id);

        -- =============================================
        -- LMC (Livro de Movimentação de Combustíveis)
        -- =============================================
        CREATE TABLE IF NOT EXISTS lmc (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL,
            tanque_id TEXT NOT NULL REFERENCES tanques(id),
            estoque_inicial REAL NOT NULL,
            entradas REAL DEFAULT 0,
            saidas REAL DEFAULT 0,
            estoque_final REAL NOT NULL,
            diferenca REAL DEFAULT 0,
            observacoes TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(data, tanque_id)
        );

        -- =============================================
        -- Sync Queue (operações pendentes para sincronização)
        -- =============================================
        CREATE TABLE IF NOT EXISTS sync_queue (
            id TEXT PRIMARY KEY,
            operation_type TEXT NOT NULL CHECK (operation_type IN ('create', 'update', 'delete')),
            entity TEXT NOT NULL,
            data TEXT NOT NULL,
            retries INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_sync_queue_created ON sync_queue(created_at);

        -- =============================================
        -- Criar usuário admin padrão
        -- =============================================
        INSERT OR IGNORE INTO usuarios (id, nome, email, cpf, senha_hash, role, ativo)
        VALUES (
            '00000000-0000-0000-0000-000000000001',
            'Administrador',
            'admin@erpposto.com',
            '00000000000',
            '$argon2id$v=19$m=65536,t=2,p=1$YWJjZGVmZ2hpamtsbW5vcA$Z1234567890abcdefghijklmnop', -- Placeholder, deve ser alterado
            'admin',
            1
        );
    "#)?;

    Ok(())
}
