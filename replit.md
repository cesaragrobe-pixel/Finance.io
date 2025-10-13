# FinanceIA - SaaS de Análise Financeira com IA

## Overview
Multi-tenant SaaS for AI-powered financial analysis for Brazilian businesses. Features 8-tab direct-entry interface, multi-branch operations, hierarchical field calculations, Template System, and comprehensive financial reports (DRE, Balance Sheet, Cash Flow, Cost Centers, KPIs). Freemium model with basic data collection and advanced paid features.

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
- **Multi-tenancy**: Isolated tenant data
- **Template System**: Reusable field structures (create, edit, apply to periods)
- **8-Tab Manual Entry**: Caixa/Bancos, Vendas, Estoques, Contas a Receber CP/LP, Contas a Pagar CP/LP, Imobilizado, Folha, Encargos
- **Hierarchical Fields**: Parent-child with automatic calculations (currently 2 levels, expanding to 3)
- **Multi-branch**: Multiple business units per tenant
- **Historical Periods**: Navigate through time periods
- **Business Rules**: Field cloning (structure only), field inheritance (HQ → branches)

### Current Data Structure - HiAto Tenant

#### Tab RECEITAS - Hierarchical Structure (IMPLEMENTED)
```
📂 RECEITAS (tab)
  ├─ 💰 Receitas de Vendas (COMPOSITE - nível 1)
  │   ├─ 📦 Pães e Salgados (CALCULATED - nível 2)
  │   │   ├─ Pão Francês (MONEY - nível 3)
  │   │   ├─ Pão de Forma (MONEY - nível 3)
  │   │   └─ Salgados Fritos (MONEY - nível 3)
  │   ├─ 📦 Bolos e Tortas (CALCULATED - nível 2)
  │   │   ├─ Bolo Simples (MONEY - nível 3)
  │   │   ├─ Bolo Decorado (MONEY - nível 3)
  │   │   └─ Tortas (MONEY - nível 3)
  │   ├─ 📦 Confeitaria Fina (CALCULATED - nível 2)
  │   ├─ 📦 Bebidas (CALCULATED - nível 2)
  │   └─ 📦 Outros Produtos (CALCULATED - nível 2)
  └─ 💼 Receitas Não Operacionais (COMPOSITE - nível 1)
      ├─ Juros Cobrados (MONEY)
      ├─ Multas Cobradas (MONEY)
      └─ Outras Receitas Não Operacionais (MONEY)
```

#### Tab DESPESAS - Hierarchical Structure (IMPLEMENTED)
```
📂 DESPESAS (tab)
  ├─ 💼 Despesas Operacionais (PARENT - nível 1)
  │   ├─ Aluguel (MONEY)
  │   ├─ Energia Elétrica (MONEY)
  │   ├─ Água e Esgoto (MONEY)
  │   ├─ Telefone e Internet (MONEY)
  │   ├─ Salários e Encargos (MONEY)
  │   ├─ Marketing e Publicidade (MONEY)
  │   ├─ Manutenção e Reparos (MONEY)
  │   ├─ Combustível (MONEY)
  │   ├─ Material de Escritório (MONEY)
  │   └─ Despesas Administrativas (MONEY)
  └─ 💼 Despesas Não Operacionais (PARENT - nível 1)
      ├─ Juros Pagos (MONEY)
      ├─ Multas Pagas (MONEY)
      └─ Outras despesas não operacionais (MONEY)
```

**Key Implementation Details**:
- Tab renamed: "VENDAS" → "RECEITAS"
- 2-group structure in both tabs: Operacionais/Não Operacionais
- RECEITAS uses COMPOSITE parents for auto-sum calculation
- DESPESAS uses PARENT type for grouping
- Full 3-level hierarchy with automatic calculations

## Completed Features ✅
- Multi-tenant infrastructure with authentication & authorization
- PostgreSQL database with Drizzle ORM
- Template System (create/edit/delete/apply)
- 8-tab Manual Entry interface with **3-level hierarchical fields**
- Multi-branch support
- Historical period management
- Sample data: HiAto - Panificação (60 periods, Jan 2020 - Dec 2024, 83+ fields with realistic data)
- Report interfaces (DRE, Balance Sheet, Cash Flow, Cost Centers, KPIs) - **currently with mock data**

## DRE Dinâmico - Visão Completa & Roadmap

### 🎯 Visão Geral
DRE interativo e configurável com múltiplos parâmetros de análise, permitindo ao usuário personalizar completamente sua visualização e comparações financeiras.

### 📊 Parâmetros de Configuração (Menu Superior Fixo)

#### PARÂMETRO 1 - Análise Vertical (A.V)
- Opções: Não / Sim
- Se Sim: Dropdown para selecionar colunas que mostrarão A.V (% sobre Receita Líquida)

#### PARÂMETRO 2 - Análise Horizontal (A.H)
- Opções: Não / Sim  
- Se Sim: Dropdown para selecionar colunas que mostrarão A.H (variação vs período comparativo)

#### PARÂMETRO 3 - Análise Comparativa
- Dropdown com opções:
  - **Ponto Zero**: 1ª apuração de resultados (baseline evolutivo)
  - Média dos últimos 12 meses
  - Média dos últimos 6 meses
  - Média dos últimos 3 meses
  - Mês anterior
  - Mesmo mês ano anterior

#### PARÂMETRO 4 - Mostrar Períodos Anteriores
- Exibe múltiplos meses na tela entre média e período vigente
- Opções: 3 meses / 6 meses / 12 meses

#### PARÂMETRO 5 - Mostrar Centros de Custo (C/C)
- Exibe desdobramento de 1º nível dos C/C ao lado de cada conta

#### Botões de Controle
- **"Ir para Análise de Centros de Custo"**: Atalho para relatório detalhado de C/C
- **"Fixar Padrão"**: Salva configurações atuais como padrão para próximos acessos
- **"Restaurar Padrão"**: Retorna às configurações salvas

### ⚠️ Pontos de Atenção & Soluções

#### 1. Complexidade Visual
- **Problema**: Com todos parâmetros ativos (12 meses + A.V + A.H + C/C) = 20+ colunas
- **Solução**: 
  - Scroll horizontal com colunas fixas à esquerda (nomes das contas)
  - Hierarquia visual clara com cores e indentação

#### 2. Performance de Cálculo
- **Problema**: Calcular múltiplos períodos + médias + A.V/A.H pode ser lento
- **Solução**:
  - Cache de cálculos agregados
  - Loading progressivo (dados básicos primeiro, análises depois)
  - Otimização de queries SQL

#### 3. Responsividade Mobile
- **Problema**: Tantas colunas são inviáveis em telas pequenas
- **Solução**:
  - Versão mobile simplificada (modo "cards" colapsáveis)
  - Priorizar visualização de 1-2 períodos no mobile
  - Botão "Ver mais períodos" para expandir

#### 4. UX do Menu de Parâmetros
- **Problema**: 5 parâmetros + botões pode poluir interface
- **Solução**:
  - Agrupamento visual claro (ícones + labels)
  - Menu dropdown compacto (collapsible)
  - Indicadores visuais de quais parâmetros estão ativos

### 💡 Sugestões Extras

1. **Exportar para Excel**: Download completo com todas colunas ativas
2. **Presets de Análise**: Além de "Padrão", salvar múltiplos favoritos:
   - "Análise Mensal Rápida"
   - "Visão Trimestral"
   - "Comparativo Anual"
3. **Tooltips Educativos**: Explicar "Ponto Zero", "A.V", "A.H" para usuários iniciantes
4. **Gráficos Dinâmicos**: Visualização gráfica dos períodos selecionados

### 🚀 Plano de Implementação em Fases

#### FASE 1: DRE Básico com Análise Vertical ⭐ **(PRIORIDADE)**
**ANTES DE TUDO**: Receber Excel de mapeamento campos → relatórios
- Criar APIs de agregação (transformar Manual Entry → estrutura DRE)
- Conectar dados reais da HiAto ao DRE
- Estrutura clássica: Receitas → Custos → Despesas → Resultado
- Seletor de filial e período (mês/ano)
- Implementar Parâmetro 1 (Análise Vertical)
- Visual profissional com hierarquia clara

#### FASE 2: Análise Horizontal + Comparativo
- Implementar Parâmetro 2 (Análise Horizontal)
- Implementar Parâmetro 3 (Análise Comparativa: Ponto Zero, médias, comparações)
- Indicadores visuais de variação (↑↓, cores)

#### FASE 3: Múltiplos Períodos
- Implementar Parâmetro 4 (3/6/12 meses lado a lado)
- Sistema de scroll horizontal com colunas fixas
- Gráficos de evolução temporal

#### FASE 4: Centros de Custo + Preferências
- Implementar Parâmetro 5 (C/C breakdown)
- Botões "Fixar Padrão" e "Restaurar Padrão"
- Link para relatório detalhado de C/C

#### FASE 5: Refinamentos & Extras
- Exportação Excel/PDF
- Presets de análise (favoritos)
- Tooltips educativos
- Otimizações de performance

### 📸 Referência Visual
Design inspirado na imagem fornecida: estrutura hierárquica clara, cores para destacar níveis (azul para seções, branco para itens), A.V em %, valores monetários formatados em R$.

## HiAto Tenant - Real Data Parameters

**Business Type**: Panificação (Bakery)

**Data Range**: 60 períodos (Jan 2020 - Dec 2024)

### Financial Metrics (Real Database Values)
- **Receita Mínima**: R$ 289.495,52 (período inicial)
- **Receita Máxima**: R$ 519.373,94 (período final)
- **Receita Média**: R$ 377.219,36/mês
- **Crescimento**: 1.79x (79% em 60 meses)
- **Despesa Média**: R$ 85.340,51/mês (22,74% da receita)

### Product Categories (RECEITAS tab)
**Receitas de Vendas (Operacionais)**:
- Pães e Salgados: Pão Francês, Pão de Forma, Salgados Fritos
- Bolos e Tortas: Bolo Simples, Bolo Decorado, Tortas
- Confeitaria Fina
- Bebidas
- Outros Produtos

**Receitas Não Operacionais**:
- Juros Cobrados, Multas Cobradas, Outras Receitas Não Operacionais

### Expense Categories (DESPESAS tab)
**Despesas Operacionais**: Aluguel, Energia, Água, Telefone, Salários, Marketing, Manutenção, Combustível, Material Escritório, Desp. Administrativas

**Despesas Não Operacionais**: Juros Pagos, Multas Pagas, Outras Despesas Não Operacionais

## Current Status
**System Ready**: Complete data entry system with Template functionality and 60 periods of REAL data for HiAto tenant (Panificação).

**COMPLETED**: 
- Restructured RECEITAS tab with 3-level hierarchy (Receitas de Vendas → Categories → Products + Receitas Não Operacionais)
- Restructured DESPESAS tab with 2-group structure (Operacionais/Não Operacionais)
- Documentation updated with real database parameters

**NEXT CRITICAL STEP**: Awaiting Excel field mapping from user to connect Manual Entry data → Financial Reports (starting with DRE Phase 1).

## Key IDs for Development
- Template Panificação: `636ed607-0565-4025-97f6-59d67c76c42c` (83+ fields)
- Tenant HiAto: `051324c4-3537-4772-8743-f5b4ed3e3519`
- Branch HiAto: `b70f1afe-a999-4a43-8d06-e3626ec3f598`
- 60 periods populated: Jan 2020 - Dec 2024
