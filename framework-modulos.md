# Framework Completo de Planejamento de Módulos

Este framework deve ser seguido rigorosamente ao iniciar cada novo módulo/relatório do sistema para garantir consistência técnica, visual e de processo, evitando o retrabalho e os problemas enfrentados no desenvolvimento da DRE.

## Objetivo do Framework

Criar um plano estruturado em 11 etapas para cada novo módulo, baseado em 3 pilares:
1. **Padrões Técnicos Replicáveis** - extraídos da DRE funcional
2. **Padrões de Design/UI Replicáveis** - extraídos da DRE funcional  
3. **Regras de Negócio Específicas** - levantadas via questionário estruturado de 25 perguntas

---

## PARTE 1: Padrões Técnicos Replicáveis

### 1.1 Estrutura de Componentes (Single-File Pattern)

**Localização**: `/client/src/pages/[ModuleName]Page.tsx`

**Estrutura padrão** (ordem obrigatória de blocos):

1. **Imports** - React, TanStack Query, Shadcn, Lucide icons
2. **Types & Interfaces** - ModuleData, ModuleConfig, etc.
3. **Context** - LayoutConfigContext (evita prop-drilling em 100+ células)
4. **Grid & Layout Helpers** - getGridTemplateColumns, getStickyOffsets
5. **Custom Table Components** - ModuleTable, ModuleRow, ModuleCell
6. **Main Page Component** - Estado, queries, handlers, render

**Benefícios**:
- ✅ Todos os componentes em um lugar (fácil manutenção)
- ✅ Context evita passar props em 100+ células
- ✅ Helpers de layout centralizados

---

### 1.2 Sistema Scroll + Sticky Columns (CRÍTICO ⚠️)

**Esta foi a área com MAIS retrabalho na DRE - seguir exatamente este padrão**

#### Container de Scroll (HTML/CSS exato)

```tsx
<div className="relative max-w-full overflow-x-auto max-h-[calc(100vh-200px)] overflow-y-auto">
  <table style={{ minWidth: 'max-content' }}>
    <thead className="sticky top-0 z-30 bg-primary">
      {/* Cabeçalhos sticky verticalmente */}
    </thead>
    <tbody>
      {/* Células com sticky horizontal */}
    </tbody>
  </table>
</div>
```

#### Z-Index Hierarchy (NUNCA alterar)

- `z-30` → `<thead>` (sempre visível no topo)
- `z-20` → Células sticky laterais (descrição, atual, A.V., A.H.)
- `z-10` → [reservado para modais/dialogs]
- `z-0` → Células normais (default)

#### Sticky Columns - Offsets Padrão DRE

| Coluna | Largura | Left Offset | Quando Visível |
|--------|---------|-------------|----------------|
| Descrição | 300px | 0px | Sempre |
| Comparativo OU Atual (sem comp) | 140px | 300px | Sempre |
| A.V. Comparativo | 90px | 440px | Se showAV && showComparative |
| Atual (com comparativo) | 140px | 530px (com A.V.) ou 440px (sem A.V.) | Se showComparative |
| A.V. Atual | 90px | 670px (comp+A.V.) ou 440px (sem comp) | Se showAV |
| A.H. | 90px | Calculado dinamicamente | Se showAH && showComparative |

#### Backgrounds Sticky (100% OPACOS - obrigatório)

```typescript
const stickyBgClasses: Record<string, string> = {
  header: 'bg-primary text-primary-foreground',
  group: 'bg-muted',           // NÃO usar /30 ou /50
  detail: 'bg-background',      // Sempre 100% opaco
  total: 'bg-muted',
  final: 'bg-accent'
}
```

**Por quê 100% opaco?** Scroll horizontal faz células passarem "por baixo" das sticky. Transparência causa "vazamento visual".

#### ANTI-PATTERNS (NÃO fazer ❌)

```tsx
// ❌ ERRADO - Overflow hidden quebra sticky
<div className="overflow-hidden"><table>...</table></div>

// ❌ ERRADO - Z-index dinâmico (imprevisível)
<td style={{ zIndex: isSticky ? 20 : 0 }}>

// ❌ ERRADO - Background transparente em sticky
<td className="sticky left-0 bg-muted/30">

// ❌ ERRADO - Múltiplos containers de scroll
<div className="overflow-auto">
  <div className="overflow-x-auto"><table>...</table></div>
</div>
```

---

### 1.3 Gerenciamento de Estado Local

#### Estado de Configurações

```typescript
interface ModuleConfig {
  analiseVertical: boolean
  analiseHorizontal: boolean
  comparativoCom: string  // "", "media-3", "media-6", "media-12", "mes-anterior"
  mostrarPeriodos: string // "", "3", "6", "12"
}
```

#### Persistência localStorage (MVP)

```typescript
// Carregar ao montar
useEffect(() => {
  const saved = localStorage.getItem('module-config-default')
  if (saved) setConfig(JSON.parse(saved))
}, [])

// Salvar como padrão
const handleFixDefault = () => {
  localStorage.setItem('module-config-default', JSON.stringify(config))
}
```

#### Sincronização Automática de Configs

```typescript
// Sincronizar "Mostrar períodos" com "Comparar com" (médias)
useEffect(() => {
  const map = { 'media-3': '3', 'media-6': '6', 'media-12': '12' }
  if (config.comparativoCom in map) {
    setConfig(prev => ({ ...prev, mostrarPeriodos: map[config.comparativoCom] }))
  }
}, [config.comparativoCom])

// Limpar comparativo quando A.H. desativada
useEffect(() => {
  if (!config.analiseHorizontal) {
    setConfig(prev => ({ ...prev, comparativoCom: "" }))
  }
}, [config.analiseHorizontal])
```

---

### 1.4 Data Fetching com TanStack Query (Paralelo)

```typescript
// Query principal (período atual)
const { data: moduleData, isLoading } = useQuery<ModuleData>({
  queryKey: ['/api/reports/module', selectedPeriodId],
  enabled: !!selectedPeriodId,
})

// Queries paralelas (períodos históricos)
const previousPeriodsQueries = useQuery({
  queryKey: ['/api/reports/module-multiple', previousPeriodIds],
  queryFn: async () => {
    const results = await Promise.all(
      previousPeriodIds.map(id => fetch(`/api/reports/module/${id}`).then(r => r.json()))
    )
    return results as ModuleData[]
  },
  enabled: previousPeriodIds.length > 0,
})

// Query comparativa (condicional)
const { data: comparativeData } = useQuery<ModuleData | null>({
  queryKey: ['/api/reports/module/comparative', branchId, selectedPeriodId, comparisonType],
  enabled: config.analiseHorizontal && !!branchId && !!comparisonType,
})
```

---

### 1.5 Drawer de Configurações (Shadcn Sheet)

```tsx
<Sheet open={configSheetOpen} onOpenChange={setConfigSheetOpen}>
  <SheetContent side="right" className="w-[400px] sm:w-[540px]">
    <SheetHeader>
      <SheetTitle>Configurações de Análise</SheetTitle>
    </SheetHeader>
    
    <div className="space-y-6 py-6">
      {/* Checkbox: Análise Vertical */}
      {/* Checkbox: Análise Horizontal */}
      {/* Select: Comparar com (só se A.H. ativo) */}
      {/* Select: Mostrar períodos */}
    </div>
    
    <div className="flex gap-2">
      <Button onClick={handleApplyConfig}>Aplicar</Button>
      <Button variant="outline" onClick={handleFixDefault}>Fixar como Padrão</Button>
      <Button variant="ghost" onClick={handleRestoreDefault}>Restaurar</Button>
    </div>
  </SheetContent>
</Sheet>
```

---

### 1.6 Formatação de Números (Padrão Brasil)

```typescript
// Monetário (sem R$, negativo com -)
const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(value)

// Percentual (1 casa decimal)
const formatPercent = (value: number) => `${value.toFixed(1)}%`

// Período (MM/YYYY → Nome Mês / AA)
const formatPeriodHeader = (period: string) => {
  const months = ['Janeiro', 'Fevereiro', ..., 'Dezembro']
  const [month, year] = period.split('/')
  return `${months[parseInt(month) - 1]} / ${year.slice(-2)}`
}
```

---

### 1.7 Cálculos de Análises

```typescript
// Análise Vertical (% sobre base)
const calculateAV = (value: number, base?: number) => {
  const baseValue = base ?? moduleData?.vendasLiquidas ?? 0
  return baseValue === 0 ? 0 : (Math.abs(value) / baseValue) * 100
}

// Análise Horizontal (variação %)
const calculateAH = (current: number, comparative: number) => {
  return comparative === 0 ? 0 : ((current - comparative) / Math.abs(comparative)) * 100
}

const formatAH = (ah: number, lineType: 'receita' | 'despesa') => {
  const threshold = 2
  if (Math.abs(ah) < threshold) return { text: formatPercent(ah), color: 'text-muted-foreground' }
  
  const color = lineType === 'receita'
    ? (ah > 0 ? 'text-chart-2' : 'text-destructive')
    : (ah > 0 ? 'text-destructive' : 'text-chart-2')
  
  return { text: formatPercent(ah), color }
}
```

---

### 1.8 Test IDs (Convenção E2E)

- Labels: `data-testid="label-[nome-campo]"`
- Valores: `data-testid="value-[nome-campo]"`
- A.V.: `data-testid="av-[nome-campo]"`
- A.H.: `data-testid="ah-[nome-campo]"`
- Botões: `data-testid="button-[ação]"`

---

## PARTE 2: Padrões de Design e UI Replicáveis

### 2.1 Hierarquia Visual de Linhas (5 Variants)

| Variant | Uso | Classes Tailwind |
|---------|-----|------------------|
| `header` | Cabeçalho da tabela | `bg-primary text-primary-foreground font-bold text-sm` |
| `group` | Seção expansível | `bg-muted/30 font-bold text-base` |
| `detail` | Itens individuais | `bg-background font-normal text-sm` |
| `total` | Subtotais | `bg-muted/30 font-bold text-base` |
| `final` | Resultado principal | `bg-primary/10 font-extrabold text-sm` |

---

### 2.2 Cores Semânticas (Tokens HSL)

**Receitas/Ganhos**: `text-chart-2` (HSL: `142 76% 36%` = verde)  
**Despesas/Perdas**: `text-destructive` (HSL: `0 84% 60%` = vermelho)  
**Neutro**: `text-foreground` (HSL: `222 47% 11%`)  
**Secundário**: `text-muted-foreground` (HSL: `215 16% 47%`)

**Regra de Herança A.V.** (CRÍTICO): Colunas de percentual A.V. DEVEM herdar a cor da coluna de valor nominal.

---

### 2.3 Tipografia e Tamanhos

- **text-sm**: 0.875rem (14px) - headers, details, final
- **text-base**: 1rem (16px) - groups, totals
- **font-normal**: 400
- **font-bold**: 700
- **font-extrabold**: 800

**Indentação**:
- Nível 1: `pl-4` (16px)
- Nível 2: `pl-8` (32px)
- Nível 3: `pl-16` (64px)

---

### 2.4 Espaçamento

- **Padding células**: `p-2` (8px)
- **Borders**: `border-b` (apenas horizontal)
- **Gaps botões**: `gap-2` (8px)
- **Seções drawer**: `space-y-4` (16px) ou `space-y-6` (24px)

---

### 2.5 Interatividade

- **Linhas clicáveis**: `cursor-pointer hover-elevate`
- **Ícones expand**: `<ChevronDown />` (expandido) / `<ChevronRight />` (colapsado)
- **Botões**: variants `default`, `outline`, `ghost` + size `sm`
- **Drawer**: `side="right"` + `w-[400px] sm:w-[540px]`

---

### 2.6 Responsividade

- Container: `overflow-x-auto`
- Table: `minWidth: 'max-content'`
- Sticky columns funcionam em touch

---

### 2.7 Estados Loading/Erro/Vazio

```tsx
{isLoading && <p>Carregando dados...</p>}
{error && <p className="text-destructive">Erro ao carregar relatório.</p>}
{!data && <p>Nenhum período disponível.</p>}
```

---

## PARTE 3: Questionário Estruturado (25 Perguntas)

### Seção A: Identificação do Módulo (3 perguntas)

**A1.** Qual o nome completo do módulo/relatório?  
**A2.** Qual será a rota/URL da página?  
**A3.** Posição no menu de navegação e ícone sugerido?

---

### Seção B: Estrutura de Dados (8 perguntas)

**B1.** Quais são as SEÇÕES PRINCIPAIS do relatório?  
**B2.** Cada seção tem SUBSEÇÕES? Descrever hierarquia.  
**B3.** Quais campos são CALCULADOS vs ENTRADOS MANUALMENTE?  
**B4.** Qual a BASE para Análise Vertical neste módulo?  
**B5.** Quais TOTAIS e SUBTOTAIS existem? Como são calculados?  
**B6.** Existe alguma FÓRMULA DE VALIDAÇÃO obrigatória?  
**B7.** Campos devem mostrar valores NEGATIVOS entre parênteses ou com sinal "-"?  
**B8.** Há campos que NÃO devem aparecer em certas condições?

---

### Seção C: Fontes de Dados (2 perguntas)

**C1.** De onde vêm os dados deste relatório?  
- [ ] Entrada manual (interface 8 abas)
- [ ] Campos hierárquicos já cadastrados
- [ ] Cálculo de outros relatórios
- [ ] APIs externas

**C2.** Se entrada manual, quais ABAS alimentam este relatório?

---

### Seção D: Análises e Comparações (4 perguntas)

**D1.** Análise Vertical (A.V.) faz sentido neste relatório?  
**D2.** Análise Horizontal (A.H.) faz sentido neste relatório?  
**D3.** Comparativos específicos além dos padrões? (média 3/6/12m, mês anterior)  
**D4.** Quantos períodos históricos mostrar por padrão?

---

### Seção E: Regras de Negócio Específicas (4 perguntas)

**E1.** Cores ou destaques especiais além de receita=verde, despesa=vermelho?  
**E2.** Ordenação das linhas: alfabética, manual, por valor?  
**E3.** Existem NOTAS EXPLICATIVAS ou OBSERVAÇÕES?  
**E4.** Drill-down (clicar em linha para ver detalhes)?

---

### Seção F: Funcionalidades Extras (2 perguntas)

**F1.** Exportação: PDF, Excel, ambos, nenhuma?  
**F2.** Gráficos ou visualizações complementares?

---

### Seção G: Priorização MVP (2 perguntas)

**G1.** Quais funcionalidades são OBRIGATÓRIAS para MVP?  
**G2.** Existe algum EDGE CASE crítico?

---

## Processo de Uso do Framework (4 Fases)

### FASE 1: Levantamento (30-60 min)

**Objetivo**: Coletar informações do usuário via questionário

**Atividades**:
1. Agent apresenta 25 perguntas
2. Usuário responde (pode ser assíncrono)
3. Agent confirma entendimento

**Entregável**: Respostas completas documentadas

---

### FASE 2: Planejamento (30-45 min)

**Objetivo**: Criar plano de 11 etapas

**Atividades**:
1. Agent revisa Parte 1 (padrões técnicos) + Parte 2 (padrões design)
2. Agent identifica DESVIOS necessários
3. Agent cria plano de 11 etapas baseado nas respostas

**Entregável**: Plano de 11 etapas completo

---

### FASE 3: Documentação (15 min)

**Objetivo**: Registrar plano no replit.md

**Atividades**:
1. Adicionar seção "## Módulo [Nome] - Plano de Implementação"
2. Incluir: plano de 11 etapas, referências às Partes 1 e 2, desvios, estimativa de tempo

**Entregável**: replit.md atualizado

---

### FASE 4: Desenvolvimento Incremental

**Objetivo**: Implementar etapa por etapa

**Atividades**:
1. Desenvolver ETAPA N
2. Marcar conclusão no replit.md
3. Testar com `run_test` (se aplicável)
4. **User valida** antes de avançar para ETAPA N+1

**Validação Final**:
- Architect review completo
- Testes E2E abrangentes
- Documentar padrões novos (se houver)

**Entregável**: Módulo completo e funcional

---

## Benefícios Esperados

✅ Redução de 60-70% no retrabalho  
✅ Economia de 40-50% no tempo de refinamentos  
✅ Consistência visual 100% entre módulos  
✅ Contexto preservado via documentação  
✅ Menos alucinações do agent  
✅ Desenvolvimento previsível (11 etapas + estimativas)  
✅ Custos controlados (foco em regras de negócio)

---

**Última atualização**: Novembro 2025  
**Versão**: 1.0  
**Módulos cobertos**: DRE (referência), futuros (Balanço, Fluxo de Caixa, etc.)
