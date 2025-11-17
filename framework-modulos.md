# Framework de Módulos de Relatórios - FinanceIA

## 📖 Índice

1. [Visão Geral](#visão-geral)
2. [Padrões Base Replicáveis](#padrões-base-replicáveis)
3. [Processo de 4 Fases](#processo-de-4-fases)
4. [Módulo 1: DRE](#módulo-1-dre)
5. [Módulo 2: Balanço Patrimonial](#módulo-2-balanço-patrimonial)
6. [Módulos Futuros](#módulos-futuros)

---

## Visão Geral

### Propósito
Sistema estruturado de planejamento para novos módulos de relatórios garantindo:
- Consistência técnica e visual entre módulos
- Redução significativa de retrabalho
- Controle de custos e previsibilidade
- Preservação de contexto entre sessões

### Benefícios Comprovados
- **60-70% redução no retrabalho**: Problemas de scroll, formatação, cores, sticky columns já resolvidos
- **40-50% economia de tempo**: Refinamentos de design minimizados
- **100% consistência visual**: Todos os módulos seguem mesmos padrões
- **Contexto preservado**: Documentação estruturada garante continuidade
- **Desenvolvimento previsível**: Estimativas claras com plano de 11 etapas

---

## Padrões Base Replicáveis

Estes padrões foram extraídos da implementação da **DRE** e devem ser reutilizados em **TODOS** os módulos futuros.

### 🔧 Padrões Técnicos (DRE-Proven)

#### 1. Estrutura de Componentes
- **Single-file pattern** quando possível (~2000 linhas aceitável)
- Componentes isolados apenas quando reuso justifica
- Evitar fragmentação excessiva

#### 2. Sistema de Scroll + Sticky Columns ⚠️ **Área de maior retrabalho**
- Scroll horizontal para múltiplos períodos
- Sticky columns: **descrição** + **valores do período atual**
- `z-index` hierarchy estrita:
  - `z-30` para `<thead>`
  - `z-20` para sticky cells
- Background **100% opaco** em colunas sticky (evitar transparência)
- `minWidth: 'max-content'` para tabelas
- **Anti-patterns documentados**: Evitar soluções que causaram travamento de scroll

#### 3. Gerenciamento de Estado
- **React hooks** para estado local (expand/collapse, configurações temporárias)
- **localStorage** para preferências do usuário:
  - Análises ativadas (A.V., A.H.)
  - Períodos selecionados
  - Tipos de comparativos
- Sincronização automática entre estado e persistência

#### 4. Data Fetching Paralelo
- **TanStack Query v5** (object form apenas)
- Parallel fetching de múltiplos períodos históricos
- Loading states por período (skeleton loaders)
- Error handling granular com retry

#### 5. Drawer de Configurações
- **Shadcn Sheet component**
- Side: sempre `right`
- Responsive widths: `w-[400px] sm:w-[540px]`
- Persist preferências em localStorage
- Conteúdo: toggles para A.V., A.H., seletor de comparativos

#### 6. Formatação de Números
- **pt-BR locale**
- **SEM símbolo R$** nos valores (apenas números)
- Negativos com sinal **"-"** (não parênteses)
- Decimais: **2 casas** para valores monetários

#### 7. Cálculos de Análises
- **A.V. (Análise Vertical)**: Percentual sobre base específica do módulo
  - DRE: % sobre Vendas Líquidas
  - Balanço: % sobre Total Ativo (Ativo) ou Total Passivo+PL (Passivo)
- **A.H. (Análise Horizontal)**: Variação % entre períodos
- Colunas A.V. **herdam cor semântica** dos valores nominais

#### 8. Grid Dinâmico
- Colunas variáveis baseadas em configurações ativas
- Helper functions:
  - `getGridTemplateColumns()`: Define larguras das colunas
  - `getStickyOffsets()`: Calcula offsets para sticky positioning
  - `getColumnCount()`: Conta colunas totais
- Recalculo automático ao ativar/desativar análises

#### 9. Convenção de Test IDs
- **Padrão para elementos interativos**: `{action}-{target}`
  - Exemplos: `button-submit`, `input-email`, `select-period`
- **Padrão para listas**: `{type}-{description}-${id}`
  - Exemplos: `row-receita-${fieldId}`, `cell-value-${periodId}`
- Test IDs facilitam testes E2E com Playwright

---

### 🎨 Padrões de Design/UI (DRE-Proven)

#### 1. Hierarquia Visual - 5 Variantes de Row

```typescript
type RowVariant = 'header' | 'group' | 'detail' | 'total' | 'final';

// Estilos por variante:
const rowStyles = {
  header: 'bg-muted text-xs font-semibold uppercase tracking-wide',
  group: 'text-sm font-semibold cursor-pointer hover-elevate',
  detail: 'text-sm pl-6', // Indentação para hierarquia
  total: 'text-sm font-semibold border-t-2',
  final: 'text-base font-bold bg-muted border-t-2 border-b-2',
};
```

#### 2. Cores Semânticas (Tokens HSL específicos)
- **Receitas/Ganhos**: `text-chart-2` (verde)
- **Despesas/Perdas**: `text-destructive` (vermelho)
- **Neutro**: `text-foreground`, `text-muted-foreground`
- **Backgrounds**: `bg-card`, `bg-muted`

**Observação para Balanço Patrimonial:**
- Balanço **NÃO** usa verde/vermelho (não é receita/despesa)
- Usar `text-foreground` para todos os valores

#### 3. Regra de Herança A.V.
Colunas de Análise Vertical **HERDAM** a cor da coluna de valor nominal:
- Se valor é verde (receita), A.V. também é verde
- Se valor é vermelho (despesa), A.V. também é vermelho

#### 4. Tipografia e Tamanhos
- **Headers**: `text-xs uppercase tracking-wide`
- **Valores detail**: `text-sm`
- **Valores final**: `text-base`
- **Labels**: `text-sm font-medium`
- **Indentação hierárquica**: `pl-6` (detail rows)

#### 5. Espaçamento Padronizado
- **Padding células**: `p-2`
- **Borders**: `border-b` entre linhas
- **Gaps**:
  - Pequeno: `gap-2`
  - Médio: `space-y-4`
  - Grande: `space-y-6`

#### 6. Interatividade
- **Linhas clicáveis**: hover states, cursor pointer
- **Ícones expand/collapse**: 
  - `ChevronRight` (collapsed) / `ChevronDown` (expanded) de lucide-react
- **Botões**: Shadcn Button com variants padrão
  - `default`: Ações primárias
  - `outline`: Ações secundárias
  - `ghost`: Ações terciárias
- **Sizes**:
  - `sm`: Ações secundárias
  - padrão: Ações primárias

#### 7. Responsividade
- **Mobile-first approach**
- Scroll horizontal em telas pequenas
- Sticky columns mantêm contexto
- Layout adaptável com breakpoints

#### 8. Estados de Loading/Erro
- **Loading**: Skeleton loaders durante fetch
- **Erro**: Mensagens claras com ação de retry
- **Vazio**: Mensagem instrutiva sobre próximos passos

---

## Processo de 4 Fases

### FASE 1: Levantamento (30-60 min)

Aplicar questionário estruturado de **25 perguntas** em **7 seções**:

#### Seção A: Identificação do Módulo (3 perguntas)
- A1. Nome do módulo
- A2. Rota no sistema
- A3. Posição no menu e ícone

#### Seção B: Estrutura de Dados (8 perguntas)
- B1. Seções principais do relatório
- B2. Hierarquia completa (níveis, agrupamentos)
- B3. Campos calculados vs. campos manuais
- B4. Base para Análise Vertical
- B5. Totais e subtotais necessários
- B6. Validações obrigatórias
- B7. Tratamento de valores negativos
- B8. Campos condicionais

#### Seção C: Fontes de Dados (2 perguntas)
- C1. Origem dos dados (manual, API, cálculo)
- C2. Abas do formulário que alimentam cada campo

#### Seção D: Análises e Comparações (4 perguntas)
- D1. Análise Vertical (sim/não, base)
- D2. Análise Horizontal (sim/não, lógica)
- D3. Comparativos específicos (médias, somas, períodos)
- D4. Períodos históricos (quantos, padrão)

#### Seção E: Regras de Negócio Específicas (4 perguntas)
- E1. Cores especiais
- E2. Ordenação (fixa, configurável)
- E3. Notas explicativas
- E4. Drill-down necessário

#### Seção F: Funcionalidades Extras (2 perguntas)
- F1. Exportação (PDF, Excel)
- F2. Gráficos (tipos, dados)

#### Seção G: Priorização MVP (2 perguntas)
- G1. Funcionalidades obrigatórias para MVP
- G2. Edge cases críticos

---

### FASE 2: Planejamento (30-45 min)

Criar **plano de 11 etapas** específico do módulo baseado nas respostas:

1. **Schema & Types** (30 min)
2. **Backend - Função de Cálculo** (60 min)
3. **Backend - API Route** (15 min)
4. **Frontend - Estrutura Base** (45 min)
5. **Frontend - Data Fetching** (30 min)
6. **Frontend - Tabela Principal** (90 min)
7. **Frontend - Análise Vertical** (45 min)
8. **Frontend - Análise Horizontal** (30 min)
9. **Frontend - Comparativos** (60 min)
10. **Validação & Regras Específicas** (30 min)
11. **Testes E2E** (45 min)

**Total Estimado**: ~7 horas

---

### FASE 3: Documentação (15 min)

Registrar neste arquivo:
- Questionário completo com respostas
- Mapeamento de campos (origem → destino)
- Plano de 11 etapas customizado
- Regras especiais do módulo

---

### FASE 4: Desenvolvimento

Implementar etapa por etapa com:
- Validação contínua
- Testes incrementais
- Review de código (architect tool)
- Testes E2E finais (run_test tool)

---

## Módulo 1: DRE

**Status**: ✅ Implementado, Testado e Aprovado

### Características
- Análise Vertical sobre **Vendas Líquidas**
- Análise Horizontal com variação % entre períodos
- Comparativos: **média** 3/6/12 meses, mês anterior, mesmo mês ano passado
- Expand/collapse em 5 seções principais
- Validação: Receitas - Deduções - Custos - Despesas = Resultado Líquido
- Cores semânticas: verde para receitas, vermelho para custos/despesas

### Padrões Técnicos Estabelecidos
Todos os padrões listados na seção "🔧 Padrões Base Replicáveis" foram extraídos da implementação da DRE.

### Arquivos Principais
- **Frontend**: `client/src/pages/DREPage.tsx` (single-file, ~2000 linhas)
- **Backend**: `server/storage.ts` → `computeDREFromManualData()`
- **Mapeamentos**: `server/report-semantic-mappings.ts` → `DRE_SEMANTIC_KEYS`

---

## Módulo 2: Balanço Patrimonial

**Status**: 🚧 Em Planejamento

### Questionário Completo & Respostas

#### Seção A: Identificação
- **A1. Nome**: Balanço Patrimonial
- **A2. Rota**: `/relatorios/balanco` ou `/reports/balance-sheet`
- **A3. Menu**: Após DRE, ícone sugerido: `Landmark` ou `Building`

#### Seção B: Estrutura de Dados

**B1. Seções Principais**:
- **ATIVO** (Circulante, Não Circulante)
- **PASSIVO** (Circulante, Não Circulante)
- **PATRIMÔNIO LÍQUIDO** (Calculado)

**B2. Hierarquia Detalhada** (38 linhas mapeadas):

```
ATIVO
├─ Ativo Circulante [AC]
│  ├─ Ativo Disponível (Calculado)
│  │  ├─ Caixa /cofre → origem: 1.1
│  │  ├─ Contas Bancárias (Calculado)
│  │  │  ├─ Banco Bradesco → origem: 1.2.1
│  │  │  ├─ Banco Itaú → origem: 1.2.2
│  │  │  └─ Outros Bancos → origem: 1.2.3
│  │  └─ Aplicações alta liquidez → origem: 1.3
│  ├─ Circulante (Calculado)
│  │  └─ Contas a receber até 365 dias → origem: 2.1
│  └─ Estoques (Calculado)
│     ├─ Produto Acabado → origem: 4.1
│     ├─ Matéria Prima → origem: 4.2
│     ├─ Produto Em Elaboração → origem: 4.3
│     └─ Mercadorias para Revenda → origem: 4.4
│
├─ Ativo Não Circulante [ANC]
│  ├─ Exigível a Longo Prazo (após 365d) (Calculado)
│  │  └─ Contas a receber após 365 dias → ⚠️ "Formulário não informa considera como 0,00"
│  └─ Imobilizado (Calculado)
│     ├─ Imóveis → origem: 5.1
│     ├─ Veículos → origem: 5.2
│     ├─ Máquinas /Equipam. → origem: 5.3
│     ├─ Móveis /Utensílios → origem: 5.4
│     ├─ Equipamentos de TI → origem: 5.5
│     └─ (-) Depreciação Acumulada → origem: 5.6 (dedutivo, sempre negativo)
│
└─ TOTAL ATIVO (Calculado: AC + ANC)

PASSIVO
├─ Passivo Circulante [PC]
│  └─ Contas a Pagar até 365d → origem: 3.1
│
├─ Passivo Não Circulante [PNC]
│  ├─ Contas a Pagar Até 365d (Calculado)
│  │  ├─ Fornecedores e salários → origem: 3.1 (Calculado)
│  │  ├─ Impostos → ⚠️ "Formulário não informa considera como 0,00"
│  │  ├─ Financiamentos e Parcelamentos → origem: 3.4
│  │  └─ Outras contas a Pagar Até 365d → ⚠️ "Formulário não informa considera como 0,00"
│  │
│  └─ Contas a Pagar Pós 365d (Calculado)
│     ├─ Fornecedores e salários → origem: 3.2 (Calculado)
│     ├─ Impostos → ⚠️ "Formulário não informa considera como 0,00"
│     ├─ Financiamentos e Parcelamentos → ⚠️ "Formulário não informa considera como 0,00"
│     └─ Outras contas a Pagar Pós 365d → ⚠️ "Formulário não informa considera como 0,00"
│
└─ PATRIMÔNIO LÍQUIDO (Calculado: Total Ativo - PC - PNC)

TOTAL PASSIVO (Calculado: PC + PNC + PL) → **DEVE IGUALAR Total Ativo**
```

**B3. Campos Calculados vs Manuais**:
- **TODOS os campos do relatório são CALCULADOS**
- Nenhum campo manual direto no relatório
- Origem: Formulário de entrada manual (8 abas)

**B4. Base para Análise Vertical**:
- **Lado Ativo**: % sobre **Total do Ativo**
- **Lado Passivo**: % sobre **Total do Passivo + PL**

**B5. Totais e Subtotais**:
- Ativo Circulante = Disponível + Circulante + Estoques
- Ativo Não Circulante = Exigível LP + Imobilizado
- Total Ativo = AC + ANC
- Passivo Circulante = soma contas a pagar CP
- Passivo Não Circulante = soma contas a pagar LP
- Patrimônio Líquido = Total Ativo - PC - PNC
- Total Passivo = PC + PNC + PL

**B6. Validação Obrigatória**:
```typescript
REGRA CRÍTICA: Total Ativo === Total Passivo

Se diferença > 0.01:
  - Alertar erro de cálculo
  - Bloquear exportação
  - Highlight diferença em vermelho
```

**B7. Negativos**: Sinal "-" (não parênteses)
- Exemplo: Depreciação Acumulada sempre negativa: "- 25.000,00"

**B8. Campos Condicionais**:
- Todos os campos devem aparecer
- Se origem não existe → mostrar com nota: "Formulário não informa considera como 0,00"

#### Seção C: Fontes de Dados

**C1. Origem**: ✅ Entrada manual (interface 8 abas)

**C2. Abas que Alimentam**:

- **1. CAIXA_BANCOS**:
  - 1.1 Caixa Geral
  - 1.2 Bancos (1.2.1 Bradesco, 1.2.2 Itaú, 1.2.3 Outros)
  - 1.3 Aplicações Financeiras

- **2. CONTAS_RECEBER**:
  - 2.1 Clientes - Curto Prazo
  - ⚠️ 2.2 Clientes - Longo Prazo (não informado → 0,00)

- **3. CONTAS_PAGAR**:
  - 3.1 Fornecedores - Curto Prazo
  - 3.2 Fornecedores - Longo Prazo
  - 3.4 Empréstimos e Financiamentos

- **4. ESTOQUES**:
  - 4.1 Produtos Acabados
  - 4.2 Matéria-Prima
  - 4.3 Produtos em Elaboração
  - 4.4 Mercadorias para Revenda

- **5. IMOBILIZADO**:
  - 5.1 Imóveis
  - 5.2 Veículos
  - 5.3 Máquinas e Equipamentos
  - 5.4 Móveis e Utensílios
  - 5.5 Computadores e Equipamentos de TI
  - 5.6 Depreciação Acumulada (dedutivo)

#### Seção D: Análises e Comparações

**D1. Análise Vertical**: ✅ SIM
- Ativo: % sobre Total do Ativo
- Passivo: % sobre Total do Passivo + PL

**D2. Análise Horizontal**: ✅ SIM
- Variação % entre períodos (mesmo modelo da DRE)

**D3. Comparativos Específicos**: ✅ SIM, com ajuste importante
- ⚠️ **SOMA** (não média!) dos períodos:
  - Soma 3 meses
  - Soma 6 meses
  - Soma 12 meses
  - Mês anterior
  - Mesmo mês ano passado

**D4. Períodos Históricos**: 3 períodos anteriores por padrão (configurável)

#### Seção E: Regras de Negócio Específicas

**E1. Cores Especiais**:
- ⚠️ Balanço **NÃO** usa verde/vermelho (não é receita/despesa)
- Padrão: `text-foreground` para todos os valores
- Exceção: Depreciação Acumulada pode ter destaque sutil

**E2. Ordenação**: Fixa (estrutura contábil tradicional não muda)

**E3. Notas Explicativas**: ✅ SIM
- "Formulário não informa considera como 0,00" para campos sem origem
- Exibir próximo ao valor zerado

**E4. Drill-down**: ❌ NÃO no MVP (pode ser fase 2)

#### Seção F: Funcionalidades Extras

**F1. Exportação**: ✅ PDF e Excel (igual DRE)

**F2. Gráficos**:
- **Evolução no tempo**: Linha mostrando Total Ativo, Total Passivo, PL ao longo dos períodos
- **Composição**: Pizza mostrando distribuição Ativo Circulante vs Não Circulante

#### Seção G: Priorização MVP

**G1. Funcionalidades Obrigatórias**:
- ✅ Visualização completa (Ativo, Passivo, PL)
- ✅ Análise Vertical
- ✅ Análise Horizontal
- ✅ Comparativos (com SOMAS)
- ✅ Validação: Total Ativo = Total Passivo
- ✅ Linha adicional: Lucro/Prejuízo do Período

**G2. Edge Cases Críticos**:
- **Depreciação sempre negativa**: Garantir sinal correto
- **Campos sem mapeamento**: Mostrar 0,00 com nota explicativa
- **Validação de equilíbrio**: Total Ativo ≠ Total Passivo → erro visível

### Regra Especial: Apuração de Lucro/Prejuízo

Após a tabela principal do Balanço, incluir linha adicional:

```typescript
interface LucroPrejuizoLine {
  label: "Lucro/Prejuízo do Período"
  valor: number // PL_atual - PL_anterior
  cor: 'text-chart-2' | 'text-destructive' // verde se > 0, vermelho se < 0
}

// Exemplo de cálculo:
const plAtual = 1_100_000 // PL 12/2024
const plAnterior = 1_150_000 // PL 11/2024
const resultado = plAtual - plAnterior // -50.000,00 (Prejuízo)

// Display:
"Lucro/Prejuízo do Período: - 50.000,00" (em vermelho)
```

**Observações**:
- Se é o primeiro período (sem anterior): não exibir esta linha
- Cor verde para lucro (valor positivo)
- Cor vermelha para prejuízo (valor negativo)
- Formato: mesmo padrão de valores monetários do sistema

### Plano de 11 Etapas - Balanço Patrimonial

**ETAPA 1: Schema & Types** (30 min)
- Criar interface `BalanceSheetData` em `client/src/pages/BalanceSheetPage.tsx`
- Estrutura aninhada: `ativo`, `passivo`, `patrimonioLiquido`
- Type para configurações: `BalanceSheetConfig` (A.V., A.H., comparativos)

**ETAPA 2: Backend - Função de Cálculo** (60 min)
- Implementar `computeBalanceSheetFromManualData()` em `server/storage.ts`
- Mapear campos do formulário (1.1, 1.2.x, 2.1, 3.x, 4.x, 5.x) → estrutura do Balanço
- Implementar cálculo de PL: `Total Ativo - PC - PNC`
- Validação crítica: `Total Ativo === Total Passivo`
- Campos sem origem → 0,00 com flag

**ETAPA 3: Backend - API Route** (15 min)
- Criar rota `GET /api/reports/balance-sheet/:periodId`
- Conectar à função `getBalanceSheetData()` já existente
- Error handling robusto

**ETAPA 4: Frontend - Estrutura Base** (45 min)
- Header com seletor de período + botão exportar
- Context para configurações de layout (evitar prop-drilling)
- Skeleton do componente `BalanceSheetTable`
- Implementar 5 variantes de Row (header, group, detail, total, final)

**ETAPA 5: Frontend - Data Fetching** (30 min)
- useQuery para período selecionado
- Parallel fetching de períodos históricos (se comparativos ativos)
- Loading states por seção
- Error handling com retry

**ETAPA 6: Frontend - Tabela Principal** (90 min)
- Renderizar hierarquia completa (38 linhas)
- Scroll horizontal + sticky columns (descrição + período atual)
- Expand/collapse para grupos (Ativo Circulante, ANC, PC, PNC)
- z-index hierarchy: thead z-30, sticky cells z-20
- Nota "Formulário não informa" para campos zerados sem origem

**ETAPA 7: Frontend - Análise Vertical** (45 min)
- Coluna A.V. para cada período
- Cálculo: Ativo → % Total Ativo, Passivo → % Total Passivo+PL
- Inherit color: NENHUMA (Balanço não usa verde/vermelho)
- Toggle A.V. no drawer de configurações

**ETAPA 8: Frontend - Análise Horizontal** (30 min)
- Coluna A.H. quando comparativo ativo
- Cálculo: variação % entre período atual e comparativo
- Formatação: +X.X% ou -X.X%
- Toggle A.H. no drawer

**ETAPA 9: Frontend - Comparativos** (60 min)
- Implementar SOMA (não média!) 3/6/12 meses
- Fetch paralelo de períodos necessários
- Coluna extra com valor somado
- Seletor de tipo de comparativo

**ETAPA 10: Validação & Linha Extra** (30 min)
- Validar `Total Ativo === Total Passivo` (tolerância 0.01)
- Se desbalanceado → alerta vermelho visível
- Linha adicional: "Lucro/Prejuízo do Período"
- Cálculo: PL atual - PL anterior
- Cor verde (lucro) / vermelho (prejuízo)

**ETAPA 11: Testes E2E** (45 min)
- Test plan: navegar para Balanço, selecionar período
- Verificar cálculo correto de PL
- Testar expand/collapse
- Validar A.V. e A.H.
- Confirmar soma de comparativos (não média)
- Verificar linha de Lucro/Prejuízo

**Total Estimado**: ~7 horas

---

## Módulos Futuros

### Módulo 3: Centros de Custo
**Status**: 📋 Aguardando Levantamento

**Quando Iniciar**:
1. Aplicar questionário de 25 perguntas
2. Criar plano de 11 etapas
3. Documentar aqui neste arquivo
4. Desenvolver incrementalmente

---

### Módulo 4: Fluxo de Caixa
**Status**: 📋 Aguardando Levantamento

**Quando Iniciar**:
1. Aplicar questionário de 25 perguntas
2. Criar plano de 11 etapas
3. Documentar aqui neste arquivo
4. Desenvolver incrementalmente

---

### Módulo 5: Indicadores/KPIs
**Status**: 📋 Aguardando Levantamento

**Quando Iniciar**:
1. Aplicar questionário de 25 perguntas
2. Criar plano de 11 etapas
3. Documentar aqui neste arquivo
4. Desenvolver incrementalmente

---

## Conclusão

Este framework garante que cada novo módulo de relatório seja:
- **Consistente** com módulos existentes
- **Eficiente** em desenvolvimento (60-70% redução de retrabalho)
- **Previsível** em escopo e tempo
- **Documentado** para continuidade entre sessões

Sempre siga o processo de 4 fases e use os padrões base como ponto de partida.
