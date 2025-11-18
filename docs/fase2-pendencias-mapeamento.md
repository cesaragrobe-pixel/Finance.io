# Fase 2 - Pendências de Mapeamento (Semantic Keys)

## 📊 Status Atual (Pausado - Opção B)

**Data:** 17 de Novembro de 2025  
**Progresso:** Tasks 1-4 completas, Task 5 pausada intencionalmente  
**Decisão:** Completar mapeamentos na próxima sessão antes de executar migração SQL

---

## ✅ O Que Foi Completado

### 1. Arquitetura Nova (100% funcional)
- ✅ Tabelas `balance_sheet_field_mapping` e `dre_field_mapping` criadas
- ✅ Métodos dinâmicos implementados:
  - `computeBalanceSheetFromManualDataDynamic()`
  - `computeDREFromManualDataDynamic()`
- ✅ Helper `sumSemanticKeys()` com suporte a `isDeductive`
- ✅ Rotas atualizadas para usar métodos dinâmicos
- ✅ Correção crítica de polaridade aplicada (architect validou)

### 2. Mapeamentos Parciais (16/171)
- ✅ Balanço: 7 linhas mapeadas
- ✅ DRE: 9 linhas mapeadas

**Arquivo:** `docs/populate-balance-mapping.sql` (7 INSERTs executados)  
**Arquivo:** `docs/populate-dre-mapping.sql` (9 INSERTs executados)

---

## ⚠️ O Que Falta (Task 5 pendente)

### Problema Identificado pelo Architect:
- Migração SQL vai renomear **171 campos**
- Apenas **16 campos mapeados** (9%)
- **155 campos sem mapeamento** (91%)

**Consequência:** Se executar migração agora, relatórios ficarão com valores zerados para campos não mapeados.

---

## 📋 Próxima Fase - Plano de Ação

### Task 5 (continuação): Completar Mapeamentos

#### 5.1. Expandir Mapeamento do Balanço Patrimonial
**Arquivo base:** `docs/semantic-keys-migration-plan.md` (Seção "Balanço Patrimonial")

**Campos a mapear (~38 campos LEAF):**

**ATIVO CIRCULANTE:**
- `1.1.1` Caixa e Equivalentes (✅ JÁ MAPEADO - 15 keys)
- `1.1.2` Contas a Receber CP (✅ JÁ MAPEADO - 4 keys)
- `1.1.3` Estoques (✅ JÁ MAPEADO - 24 keys)

**ATIVO NÃO CIRCULANTE:**
- `1.2.1` Contas a Receber LP (❌ FALTA - ~3 keys)
  - Semantic keys: `cliente_lp_1`, `cliente_lp_2`, etc.
  
- `1.2.2` Imobilizado (❌ FALTA - ~10 keys)
  - Semantic keys: `imovel_1`, `veiculo_1`, `maquina_1`, `movel_1`, `ti_1`, `depreciacao_1`, etc.

**PASSIVO CIRCULANTE:**
- `2.1.1` Contas a Pagar CP (✅ JÁ MAPEADO - 12 keys)

**PASSIVO NÃO CIRCULANTE:**
- `2.2.1` Contas a Pagar LP (✅ JÁ MAPEADO - 6 keys)

**Total estimado:** ~13 keys pendentes no Balanço

#### 5.2. Expandir Mapeamento do DRE
**Arquivo base:** `docs/semantic-keys-migration-plan.md` (Seção "DRE")

**Campos a mapear (~142 campos LEAF):**

**1. RECEITAS:**
- `1.1` Vendas Brutas (❌ FALTA - ~50 keys de produtos)
  - Produtos: `produto_1` até `produto_50`
  - Bebidas: `bebida_1` até `bebida_10`
  - Serviços: `servico_1` até `servico_10`

- `1.2` Devoluções (❌ FALTA - ~5 keys)
  - `devolucao_1`, `devolucao_2`, etc.

- `1.3` Descontos (❌ FALTA - ~5 keys)
  - `desconto_1`, `desconto_2`, etc.

**2. CUSTOS VARIÁVEIS:**
- `2.1` CMV (❌ FALTA - ~20 keys)
  - Insumos: `insumo_1` até `insumo_20`
  - Matéria-prima: `materia_prima_1`, etc.

- `2.2` Impostos sobre Venda (❌ FALTA - ~10 keys)
  - `imposto_1` (Simples Nacional)
  - `imposto_2` (ICMS)
  - `imposto_3` (PIS)
  - `imposto_4` (Cofins)
  - etc.

- `2.3` Comissões sobre Venda (❌ FALTA - ~5 keys)
  - `comissao_1`, `comissao_2`, etc.

**3. DESPESAS OPERACIONAIS:**
- `3.1` Despesas Operacionais (❌ FALTA - ~40 keys)
  - Pessoal: `salario_1`, `encargo_1`, etc.
  - Infraestrutura: `aluguel_1`, `energia_1`, `agua_1`, etc.
  - Marketing: `marketing_1`, `publicidade_1`, etc.
  - Outras: `despesa_op_1` até `despesa_op_20`

**4. NÃO OPERACIONAIS:**
- `4.1` Receitas Não Operacionais (❌ FALTA - ~5 keys)
  - `receita_nao_op_1`, etc.

- `4.2` Despesas Não Operacionais (❌ FALTA - ~7 keys)
  - `despesa_nao_op_1`, etc.

**Total estimado:** ~142 keys pendentes no DRE

---

## 🎯 Estratégia de Execução (Próxima Sessão)

### Passo 1: Gerar Scripts SQL (30-45 min)
1. Abrir `docs/semantic-keys-migration-plan.md`
2. Para cada seção, criar INSERTs:
   ```sql
   INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys)
   VALUES ('1.1', 'Vendas Brutas', ARRAY['produto_1', 'produto_2', ...]);
   ```
3. Salvar em arquivos separados:
   - `docs/populate-balance-mapping-completo.sql`
   - `docs/populate-dre-mapping-completo.sql`

### Passo 2: Executar INSERTs (5 min)
```bash
# Via execute_sql_tool
INSERT INTO balance_sheet_field_mapping ...
INSERT INTO dre_field_mapping ...
```

### Passo 3: Validar Mapeamentos (10 min)
```sql
-- Verificar contagem
SELECT COUNT(*) FROM balance_sheet_field_mapping; -- Esperar ~38
SELECT COUNT(*) FROM dre_field_mapping; -- Esperar ~142

-- Verificar semantic_keys únicos
SELECT UNNEST(semantic_keys) as key
FROM balance_sheet_field_mapping
UNION
SELECT UNNEST(semantic_keys) as key
FROM dre_field_mapping
ORDER BY key;
-- Deve retornar ~171 keys únicas
```

### Passo 4: Testar com Dados Reais (15 min)
1. Criar período de teste
2. Adicionar valores em campos
3. Gerar DRE e Balanço
4. Verificar que valores aparecem corretamente

### Passo 5: Executar Migração SQL (5 min)
```bash
# Via execute_sql_tool
-- Executar migration-semantic-keys.sql
UPDATE manual_fields SET semantic_key = ... WHERE ...;
```

### Passo 6: Validação Final (10 min)
1. Regenerar relatórios
2. Comparar valores antes/depois
3. Confirmar que totais batem

**Tempo Total Estimado:** ~1h 30min

---

## 📁 Arquivos Importantes

### Documentação:
- ✅ `docs/semantic-keys-migration-plan.md` - Mapeamento completo dos 171 campos
- ✅ `docs/migration-semantic-keys.sql` - Script de renomeação (NÃO EXECUTAR ainda)
- ✅ `docs/populate-balance-mapping.sql` - 7 INSERTs executados
- ✅ `docs/populate-dre-mapping.sql` - 9 INSERTs executados
- 📝 `docs/fase2-pendencias-mapeamento.md` - ESTE ARQUIVO

### Código:
- ✅ `server/storage.ts` - Métodos dinâmicos implementados
- ✅ `shared/schema.ts` - Tabelas de mapeamento criadas
- ✅ `server/routes.ts` - Rotas atualizadas

---

## 🎓 Aprendizados / Observações

### O Que Funcionou Bem:
1. ✅ Arquitetura de mapeamento dinâmico é sólida
2. ✅ Architect identificou problema crítico antes de quebrar produção
3. ✅ Estratégia faseada (Option A) funcionou perfeitamente

### O Que Melhorar:
1. ⚠️ Deveria ter completado TODOS os mapeamentos antes de declarar Task 5 completa
2. ⚠️ Faltou validação de parity (comparar outputs antigos vs novos)
3. ⚠️ Deveria ter criado regression test antes de migração

### Próximas Ações:
1. Completar 155 mapeamentos pendentes
2. Criar diff script (legacy vs dynamic)
3. Executar migração SQL com segurança
4. Validar em produção

---

## ✅ Critério de Sucesso (Próxima Sessão)

**Task 5 será considerada completa quando:**
1. ✅ 171/171 campos mapeados (100%)
2. ✅ Regression test mostra parity entre legacy e dynamic
3. ✅ Migração SQL executada com sucesso
4. ✅ Relatórios continuam mostrando valores corretos
5. ✅ Architect aprova Task 5

---

**Autor:** Replit Agent  
**Última atualização:** 17/11/2025 23:50 UTC
