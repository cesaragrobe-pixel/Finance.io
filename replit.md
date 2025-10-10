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

### Planned Structure Updates

#### Receitas Tab - 3-Level Hierarchical Structure (IN PROGRESS)
The "Vendas" tab will be renamed to "Receitas" to accommodate both operational and non-operational revenues:

```
📂 RECEITAS (tab)
  ├─ 💰 Receitas de Vendas (parent level 1)
  │   ├─ 📦 Categoria 1 (parent level 2)
  │   │   ├─ Produto A (level 3 - leaf)
  │   │   └─ Produto B (level 3 - leaf)
  │   ├─ 📦 Categoria 2 (parent level 2)
  │   │   ├─ Produto C
  │   │   └─ Produto D
  │   └─ ... (more categories)
  └─ 💼 Receitas Não Operacionais (parent level 1)
      └─ (future fields)
```

**Key Changes**:
- Tab renamed: "Vendas" → "Receitas"
- Added parent field "Receitas de Vendas" to group sales categories
- Added parent field "Receitas Não Operacionais" for non-operational revenues
- Existing categories (Categoria 1-6) now children of "Receitas de Vendas"
- Products remain at level 3 (deepest nesting)
- Automatic parent calculations work across all 3 levels

## Completed Features ✅
- Multi-tenant infrastructure with authentication & authorization
- PostgreSQL database with Drizzle ORM
- Template System (create/edit/delete/apply)
- 8-tab Manual Entry interface with **3-level hierarchical fields**
- Multi-branch support
- Historical period management
- Sample data: HiAto - Indústria Alimentícia (60 periods, Jan 2020 - Dec 2024, 83+ fields with realistic mock data)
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

## Current Status
**System Ready**: Complete data entry system with Template functionality and 60 periods of realistic mock data for HiAto tenant.

**IN PROGRESS**: Restructuring "Receitas" tab to support 3-level hierarchy (Receitas de Vendas → Categories → Products + Receitas Não Operacionais).

**NEXT CRITICAL STEP**: Awaiting Excel field mapping from user to connect Manual Entry data → Financial Reports (starting with DRE Phase 1).

## Key IDs for Development
- Template Indústria: `636ed607-0565-4025-97f6-59d67c76c42c` (83+ fields)
- Tenant HiAto: `051324c4-3537-4772-8743-f5b4ed3e3519`
- Branch HiAto: `b70f1afe-a999-4a43-8d06-e3626ec3f598`
- 60 periods populated: Jan 2020 - Dec 2024
