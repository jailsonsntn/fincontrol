<div align="center">

<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
<img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
<img src="https://img.shields.io/badge/Licença-MIT-yellow?style=for-the-badge" />

# 💸 FinControl

**Sistema completo de controle financeiro pessoal com gestão de cartões de crédito, gráficos interativos e autenticação via Supabase.**

[Demo](#) • [Funcionalidades](#-funcionalidades) • [Tecnologias](#-tecnologias) • [Instalação](#-instalação) • [Schema SQL](#-schema-sql)

</div>

---

## 📸 Visão Geral

FinControl é uma aplicação web moderna para gestão de finanças pessoais. Com interface glassmorphism em tema escuro, permite controlar receitas, despesas, cartões de crédito parcelados e visualizar sua saúde financeira em tempo real.

---

## ✨ Funcionalidades

### 🏠 Dashboard
- Saldo total considerando todas as compras de cartão
- Receitas e despesas do mês (manuais + cartões)
- Gráfico de evolução dos últimos 6 meses com linha separada para cartões
- Pizza de gastos por categoria + cartões
- Tabela unificada de lançamentos recentes (transações manuais e parcelas de cartão)
- Navegação por mês (anterior/próximo)

### 💳 Cartões de Crédito
- Cadastro com nome, titular, dia de fechamento e vencimento, cor e limite
- Registro de compras parceladas (1x a 12x)
- Cálculo automático do mês de cobrança de cada parcela baseado no dia de fechamento
- Visão mensal por cartão com preview de meses futuros
- Lista completa de compras com filtro e busca

### 📊 Transações
- Cadastro de receitas e despesas com categoria, data e observações
- Listagem com filtro por tipo, categoria e texto
- Edição e exclusão

### 🏷️ Categorias
- Categorias personalizadas com ícone emoji e cor
- Tipo: receita, despesa ou ambos
- 12 categorias padrão geradas automaticamente no primeiro acesso

### 📈 Relatórios
- Balanço mensal com receitas × despesas
- Gráfico de barras comparativo
- Ranking de categorias com percentual
- Resumo anual

### 🔐 Autenticação
- Cadastro com nome, e-mail e senha
- Login com e-mail e senha
- Sessão persistente via Supabase Auth
- Dados completamente isolados por usuário (Row Level Security)
- Botão de logout com nome do usuário no topo

---

## 🛠 Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework | React 18 + TypeScript 5 |
| Build | Vite 6 |
| Roteamento | React Router DOM v6 |
| Backend / Auth / DB | Supabase (PostgreSQL + Auth) |
| Gráficos | Recharts |
| Ícones | Lucide React |
| Datas | date-fns (locale pt-BR) |
| Estilo | CSS puro com variáveis e glassmorphism |

---

## 🚀 Instalação

### Pré-requisitos
- Node.js 18+
- Conta no [Supabase](https://supabase.com) com projeto criado

### 1. Clone o repositório

```bash
git clone https://github.com/jailsonsntn/fincontrol.git
cd fincontrol
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o Supabase

Edite o arquivo `src/lib/supabase.ts` com as credenciais do seu projeto:

```ts
const SUPABASE_URL = 'https://SEU_PROJETO.supabase.co'
const SUPABASE_KEY = 'sua_anon_key_aqui'
```

> As credenciais ficam em: **Supabase Dashboard → Settings → API**

### 4. Execute o Schema SQL

Abra o **SQL Editor** no Supabase e execute o conteúdo do arquivo [`schema.sql`](./schema.sql) na raiz do projeto.

Esse arquivo cria:
- Tabelas: `profiles`, `categories`, `transactions`, `cards`, `card_purchases`
- Políticas de Row Level Security (RLS) para isolamento de dados por usuário
- Trigger automático que cria o perfil no cadastro

### 5. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse: `http://localhost:5173`

---

## 🗃 Schema SQL

O arquivo [`schema.sql`](./schema.sql) contém todo o schema do banco de dados.

```
profiles          → perfil de cada usuário (vinculado ao auth.users)
categories        → categorias personalizadas por usuário
transactions      → receitas e despesas manuais
cards             → cartões de crédito cadastrados
card_purchases    → compras parceladas por cartão
```

Todas as tabelas possuem **Row Level Security** ativada — cada usuário acessa somente os próprios dados.

---

## 📁 Estrutura do Projeto

```
src/
├── components/         # Componentes reutilizáveis
│   ├── CardForm.tsx    # Formulário de cartão
│   ├── Layout.tsx      # Layout principal
│   ├── Modal.tsx       # Modal genérico
│   ├── PurchaseForm.tsx# Formulário de compra no cartão
│   ├── Topbar.tsx      # Barra de navegação superior
│   └── TransactionForm.tsx
├── context/            # Gerenciamento de estado global
│   ├── AuthContext.tsx # Autenticação Supabase
│   ├── CardsContext.tsx# Estado de cartões
│   └── FinanceContext.tsx
├── data/
│   └── categories.ts   # Categorias padrão
├── hooks/
│   └── useLocalStorage.ts
├── lib/
│   └── supabase.ts     # Cliente Supabase
├── pages/              # Páginas da aplicação
│   ├── CreditCards.tsx
│   ├── Dashboard.tsx
│   ├── Categories.tsx
│   ├── Login.tsx
│   ├── Reports.tsx
│   └── Transactions.tsx
├── types/              # Interfaces TypeScript
│   ├── cards.ts
│   └── index.ts
└── utils/
    └── formatters.ts   # Utilitários de formatação
```

---

## 🎨 Design

- **Tema**: Dark mode com background `#07080f` e mesh gradients
- **Estilo**: Glassmorphism com `backdrop-filter: blur`
- **Cards**: Glow colorido por contexto (verde = receita, vermelho = despesa, índigo = cartão)
- **Tipografia**: System font stack otimizada

---

## 📝 Licença

Este projeto está licenciado sob a licença **MIT**. Veja o arquivo [LICENSE](./LICENSE) para detalhes.

---

<div align="center">
  Desenvolvido com ❤️ · <a href="https://github.com/jailsonsntn">@jailsonsntn</a>
</div>
