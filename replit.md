# FinanceIA - SaaS de Análise Financeira com IA

## Overview
FinanceIA is a multi-tenant SaaS platform providing AI-powered financial analysis for Brazilian businesses. Its core purpose is to offer comprehensive financial reporting and analysis, enabling businesses to gain deep insights into their financial health. Key capabilities include an 8-tab direct-entry interface for financial data, support for multi-branch operations, hierarchical field calculations, a flexible Template System, and generation of essential financial reports like DRE, Balance Sheet, Cash Flow, Cost Centers, and KPIs. The platform operates on a freemium model, offering basic data collection freely while advanced analytical features are paid. The ambition is to provide a robust, intuitive, and AI-enhanced tool for financial management, tapping into the significant market potential for business intelligence in Brazil.

## User Preferences
**Communication**: Portuguese, simple everyday language, non-technical.

### Working Preferences (CRITICAL)
- **Extreme Attention**: Bug prevention, mandatory testing (`run_test` when applicable), proactive diagnosis, complete fixes, clear communication
- **Proactivity Rule**: ALWAYS consult user FIRST before proposing business rules/features NOT explicitly requested
- **Cost Optimization**: Template-first approach (Replit integrations, GitHub templates, npm packages, established frameworks)
- **Hybrid Development**: New/uncertain features → mock frontend first → user approval → backend. Well-defined features → full-stack together
- **Testing Protocol**: All tests in NEW TAB (real browser), F12 console open, clear cache if needed
- **Automated Testing**: Use `run_test` for critical/new features, complex logic, critical flows, external API integrations
- **Phased Development**: ALWAYS short phases (2-3 days), independently testable deliveries

## System Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite, Shadcn/UI, Tailwind CSS, Wouter routing, TanStack Query
- **Backend**: Node.js + Express + TypeScript, Drizzle ORM, PostgreSQL (Neon)
- **Design**: Stripe/Linear inspired, deep blue primary (#215 85% 25%), Inter font, mobile-first
- **Auth**: Session-based with roles (User, Developer, Admin)

### Core Features
- **Multi-tenancy**: Isolated tenant data management.
- **Template System**: Enables creation, editing, and application of reusable financial field structures across different periods.
- **8-Tab Manual Entry Interface**: Dedicated tabs for Caixa/Bancos, Vendas (now RECEITAS), Estoques, Contas a Receber CP/LP, Contas a Pagar CP/LP, Imobilizado, Folha, and Encargos.
- **Hierarchical Fields**: Supports up to 3 levels of parent-child fields with automatic aggregation and calculations.
- **Multi-branch Support**: Allows tenants to manage multiple business units.
- **Historical Periods**: Functionality to navigate and analyze data across different time periods.
- **Business Rules**: Includes field cloning (structure only) and field inheritance (Headquarters to branches).
- **Dynamic DRE (Demonstrativo de Resultado do Exercício)**: Interactive and configurable DRE report with parameters for Vertical Analysis, Horizontal Analysis, Comparative Analysis (e.g., against "Ponto Zero", rolling averages, prior periods), display of multiple historical periods, and breakdown by Cost Centers. Designed for performance with caching and optimized queries, and responsive design for mobile.

### Current Data Structure Example (HiAto Tenant)
- **RECEITAS Tab**: Implements a 3-level hierarchy for "Receitas de Vendas" (e.g., Pães e Salgados -> Pão Francês) and a 1-level for "Receitas Não Operacionais". Uses COMPOSITE parents for auto-sum.
- **DESPESAS Tab**: Uses a 2-group structure (Operacionais/Não Operacionais) with PARENT type for grouping.

## População de Dados Históricos - Status

### Resumo Executivo (Outubro 2025)
- **Status**: ✅ **COMPLETO** - 66 períodos populados (Jan/2020 a Dez/2024)
- **Estrutura**: 20 campos MONEY por aba RECEITAS (estrutura completa sincronizada)
- **Range de Receitas**: R$ 85.503 (Jan/2020) a R$ 468.620 (Dez/2024)
- **Crescimento**: 5.5x em 5 anos (realista para panificação)
- **Sazonalidade**: Alta temporada (Dez +30%, Jun +20%, Abr +15%), Baixa (Jan -15%, Fev -10%, Jul -8%)

### Detalhes Técnicos
- **Scripts executados**:
  1. `sync-periods-structure.ts`: Criou 1.267 campos (sincronização completa com Set/2024)
  2. `populate-all-periods-v2.ts`: Populou 60 períodos (Jan/2020 a Jun/2024)
  3. `complete-last-5-periods.ts`: Completou últimos 5 períodos (Jul-Dez/2024)
- **Validação**: 100% dos períodos com 20 campos MONEY em RECEITAS
- **Consistência**: Todas as 8 abas populadas proporcionalmente conforme parametros-hiato.md

## Ações Preventivas e Protocolos de Qualidade

### Regras Obrigatórias ANTES de Qualquer Mudança Crítica

#### 1. NUNCA Alterar Formato de Dados Sem Validação em Sandbox
- **Problema identificado**: Mudanças no formato de armazenamento (ex: CALCULATED→MONEY) quebraram contrato backend↔frontend
- **Protocolo obrigatório**:
  - Criar teste isolado em ambiente sandbox ANTES de aplicar em produção
  - Validar que frontend exibe dados corretamente APÓS mudança
  - Confirmar que agregações e cálculos automáticos continuam funcionando
  - Só aplicar em produção após teste completo bem-sucedido

#### 2. Contrato Técnico de Campos MONEY (NUNCA VIOLAR)
- **Storage**: Sempre string de centavos (ex: "10000" = R$ 100,00)
- **Input do usuário**: Usuário digita em REAIS, sistema converte para centavos
- **Formatação**: Sempre onBlur, nunca onChange (para evitar loops infinitos)
- **API Response**: GET /api/manual-field-values DEVE retornar strings em centavos
- **Frontend**: DynamicField formata para exibição (R$ com 2 casas decimais)

#### 3. Hierarquia e Cálculos Automáticos
- **COMPOSITE**: Soma automaticamente todos os filhos (CALCULATED + MONEY)
- **CALCULATED**: NÃO aceita valor direto, apenas soma filhos MONEY
- **MONEY**: Único tipo que aceita entrada direta do usuário
- **Regra crítica**: Mudança em filho MONEY DEVE atualizar pai COMPOSITE automaticamente

#### 4. Protocolo de Testes Obrigatórios
- **Antes de qualquer mudança em**:
  - Formato de armazenamento de dados
  - Lógica de cálculo hierárquico
  - Endpoints de API relacionados a campos financeiros
  - Componentes de entrada/exibição de valores monetários
- **Testes obrigatórios**:
  1. Teste de contrato backend: verificar que dados salvam no formato esperado
  2. Teste de contrato API: verificar que GET retorna formato correto
  3. Teste de frontend: verificar que valores são exibidos corretamente
  4. Teste de cálculos: verificar que agregações automáticas funcionam
  5. Teste end-to-end com Playwright: fluxo completo usuário

#### 5. Documentação de Mudanças Críticas
- **Sempre documentar em parametros-hiato.md**:
  - Formato de armazenamento de cada tipo de campo
  - Regras de cálculo e agregação
  - Comportamento esperado no frontend
  - Exemplos de valores válidos/inválidos

#### 6. Protocolo de População de Períodos Históricos
- **Validação OBRIGATÓRIA após cada período populado**:
  1. Verificar total de RECEITAS corresponde ao esperado (±1%)
  2. Verificar todas as 8 abas foram populadas
  3. Validar proporções corretas (CMV, Despesas, etc.)
  4. Confirmar campos MONEY têm valores e CALCULATED/COMPOSITE calculam corretamente
- **Sazonalidade aplicada**:
  - Alta temporada: Dezembro (+30%), Junho (+20%), Abril (+15%)
  - Baixa temporada: Janeiro (-15%), Fevereiro (-10%), Julho (-8%)
  - 10-13% dos meses COM PREJUÍZO (6-8 meses de 60) para realismo
- **Crescimento gradual**: 1.5x a 2.5x em 60 meses (Jan/2020 a Dez/2024)
- **Variações mensais**: 70% pequenas (±3-8%), 20% médias (±10-15%), 10% grandes (±20-30%)
- **Objetivo**: Economizar créditos detectando erros imediatamente, não após 59 períodos

### Lições Aprendidas
- **Custo de erro**: 1 dia de trabalho perdido em rollback de migração mal testada
- **Causa raiz**: Contrato backend↔frontend quebrado sem validação prévia
- **Solução**: Protocolos obrigatórios de validação em sandbox antes de produção
- **População de dados**: Validação período a período economiza créditos e garante consistência

## External Dependencies
- **PostgreSQL (Neon)**: Database for data storage, managed with Drizzle ORM.
- **npm packages**: Utilized for various functionalities within the Node.js and React environments (e.g., `Shadcn/UI`, `Tailwind CSS`, `Wouter`, `TanStack Query`).
- **GitHub**: For template management and potentially code hosting/version control.