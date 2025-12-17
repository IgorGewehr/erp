# ERP Posto

Sistema ERP completo para postos de combustível, desenvolvido com **Tauri 2.0** (Rust) + **React 19** + **TypeScript**.

## Características

- **Offline-First**: Funciona mesmo sem internet, sincroniza quando reconectar
- **Resiliência**: SQLite com WAL mode para proteção contra quedas de energia
- **Hardware**: Comunicação com impressoras térmicas, PIN pads e bombas via serial
- **Fiscal**: Emissão de NF-e, NFC-e e integração SAT
- **TEF**: Integração com SiTef, PayGo, Stone e outros
- **Leve**: App nativo com ~10MB, baixo consumo de memória

## Stack Tecnológica

### Frontend
- React 19 + TypeScript
- Vite 6 (bundler)
- Zustand (state management)
- TanStack Query (server state)
- Tailwind CSS 4
- React Router DOM
- React Hook Form + Zod
- Recharts (gráficos)

### Backend (Rust)
- Tauri 2.0
- SQLite (rusqlite) com connection pooling
- serialport (comunicação com hardware)
- quick-xml (processamento de XML fiscal)
- reqwest (comunicação com SEFAZ)
- argon2 (hash de senhas)

## Estrutura do Projeto

```
erp-posto/
├── src/                          # Frontend React
│   ├── components/               # Componentes UI
│   │   ├── ui/                   # Componentes base (Button, Input, etc)
│   │   ├── layout/               # Layout (Sidebar, Header, etc)
│   │   ├── forms/                # Formulários
│   │   ├── tables/               # Tabelas de dados
│   │   ├── charts/               # Gráficos
│   │   └── modals/               # Modais
│   ├── features/                 # Módulos por feature
│   │   ├── auth/                 # Autenticação
│   │   ├── dashboard/            # Dashboard
│   │   ├── vendas/               # PDV/Vendas
│   │   ├── estoque/              # Controle de estoque
│   │   ├── fiscal/               # NF-e/NFC-e
│   │   ├── tef/                  # TEF
│   │   ├── bombas/               # Controle de bombas
│   │   ├── relatorios/           # Relatórios
│   │   └── configuracoes/        # Configurações
│   ├── hooks/                    # Custom hooks
│   ├── services/                 # API services
│   ├── stores/                   # Zustand stores
│   ├── types/                    # TypeScript types
│   ├── utils/                    # Utilitários
│   ├── lib/                      # Bibliotecas internas
│   ├── constants/                # Constantes
│   └── styles/                   # CSS global
│
├── src-tauri/                    # Backend Rust
│   └── src/
│       ├── commands/             # Tauri commands (API)
│       ├── database/             # SQLite + migrations
│       ├── models/               # Structs de dados
│       ├── services/             # Lógica de negócio
│       ├── hardware/             # Comunicação com hardware
│       ├── fiscal/               # NF-e/NFC-e/SAT
│       ├── tef/                  # TEF integration
│       ├── sync/                 # Sincronização offline
│       ├── config/               # Configurações
│       └── utils/                # Utilitários
│
├── docs/                         # Documentação
├── tests/                        # Testes
└── scripts/                      # Scripts auxiliares
```

## Pré-requisitos

- Node.js 22+
- Rust 1.92+
- Para Windows: Visual Studio Build Tools

## Instalação

```bash
# Clonar repositório
cd erp-posto

# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run tauri dev

# Build para produção
npm run tauri build
```

## Módulos Principais

### PDV (Ponto de Venda)
- Venda rápida com atalhos de teclado (F2-F12)
- Busca de produtos por código/descrição
- Múltiplas formas de pagamento
- Impressão de cupom fiscal

### Abastecimento
- Integração com concentrador de bombas
- Leitura automática de encerrantes
- Registro de abastecimentos por bico

### Fiscal
- Emissão de NFC-e (consumidor)
- Emissão de NF-e (empresas)
- Integração SAT (SP)
- Contingência offline
- Cancelamento e inutilização

### TEF
- Débito, crédito e PIX
- Integração com principais adquirentes
- Comprovante digital e impresso

### Estoque
- Controle de tanques
- LMC (Livro de Movimentação de Combustíveis)
- Alertas de estoque mínimo

### Relatórios
- Vendas por período
- Fechamento de caixa
- LMC para ANP
- Exportação de XMLs

## Atalhos de Teclado (PDV)

| Tecla | Função |
|-------|--------|
| F2 | Nova Venda |
| F3 | Buscar Produto |
| F4 | Pagamento |
| F5 | Cancelar Item |
| F6 | Desconto |
| F7 | Identificar Cliente |
| F8 | Consultar Preço |
| F9 | Cancelar Venda |
| F10 | Fechar Caixa |
| F11 | Vendas Pendentes |
| F12 | Reimprimir |

## Desenvolvimento

```bash
# Rodar frontend apenas
npm run dev

# Rodar backend Rust
cd src-tauri && cargo run

# Checar tipos TypeScript
npm run typecheck

# Rodar testes
npm test

# Lint
npm run lint
```

## Licença

MIT
