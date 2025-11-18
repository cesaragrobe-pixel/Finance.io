-- =====================================================
-- SCRIPT DE MAPEAMENTO COMPLETO - DRE
-- =====================================================
-- Total de linhas DRE: ~15 linhas principais
-- Semantic keys: ~104 keys únicos (receitas, custos, despesas)
-- =====================================================

-- LIMPAR MAPEAMENTOS EXISTENTES (se quiser recomeçar)
-- DELETE FROM dre_field_mapping WHERE tenant_id IS NULL;

-- =====================================================
-- 1. RECEITAS
-- =====================================================

-- 1.1 Vendas Brutas (❌ NOVO - ~22 produtos LEAF)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('1.1', 'Vendas Brutas', ARRAY[
  'receita_produto_1', 'receita_produto_2', 'receita_produto_3', 'receita_produto_4', 'receita_produto_5',
  'receita_produto_6', 'receita_produto_7', 'receita_produto_8', 'receita_produto_9', 'receita_produto_10',
  'receita_produto_11', 'receita_produto_12', 'receita_produto_13', 'receita_produto_14', 'receita_produto_15',
  'receita_produto_16', 'receita_produto_17', 'receita_produto_18', 'receita_produto_19', 'receita_produto_20',
  'receita_produto_21', 'receita_produto_22'
], FALSE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- 1.2 Deduções de Receita - Devoluções (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('1.2', '(-) Devoluções', ARRAY[
  'receita_deducao_2'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- 1.3 Deduções de Receita - Descontos (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('1.3', '(-) Descontos Concedidos', ARRAY[
  'receita_deducao_1'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- =====================================================
-- 2. CUSTOS VARIÁVEIS
-- =====================================================

-- 2.1 CMV/CPV (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('2.1', '(-) CMV/CPV', ARRAY[
  'custo_cmv_1'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- 2.2 Impostos sobre Venda (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('2.2', '(-) Impostos sobre Venda', ARRAY[
  'custo_imposto_1', 'custo_imposto_2', 'custo_imposto_3', 'custo_imposto_4',
  'receita_deducao_3'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- 2.3 Comissões sobre Venda (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('2.3', '(-) Comissões sobre Venda', ARRAY[
  'custo_comissao_1'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- =====================================================
-- 3. DESPESAS OPERACIONAIS
-- =====================================================

-- 3.1 Despesas Operacionais (❌ NOVO - ~21 despesas LEAF)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('3.1', '(-) Despesas Operacionais', ARRAY[
  'despesa_admin_1', 'despesa_admin_2',
  'despesa_operacional_1', 'despesa_operacional_3', 'despesa_operacional_4', 'despesa_operacional_5',
  'despesa_operacional_6', 'despesa_operacional_7', 'despesa_operacional_8', 
  'despesa_operacional_9', 'despesa_operacional_10', 'despesa_operacional_11', 'despesa_operacional_12',
  'despesa_operacional_13', 'despesa_operacional_14', 'despesa_operacional_15', 'despesa_operacional_16',
  'despesa_operacional_17', 'despesa_operacional_18',
  'despesa_comercial_1'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- =====================================================
-- 4. RECEITAS/DESPESAS NÃO OPERACIONAIS
-- =====================================================

-- 4.1 Receitas Não Operacionais (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('4.1', '(+) Receitas Não Operacionais', ARRAY[
  'receita_nao_op_1', 'receita_nao_op_2', 'receita_nao_op_3'
], FALSE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- 4.2 Despesas Não Operacionais (❌ NOVO)
INSERT INTO dre_field_mapping (dre_line_code, dre_line_label, semantic_keys, is_deductive, tenant_id)
VALUES ('4.2', '(-) Despesas Não Operacionais', ARRAY[
  'despesa_nao_op_1', 'despesa_nao_op_2', 'despesa_nao_op_3'
], TRUE, NULL)
ON CONFLICT (dre_line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys, is_deductive = EXCLUDED.is_deductive;

-- =====================================================
-- VERIFICAÇÃO FINAL
-- =====================================================

-- 1. Contar linhas mapeadas no DRE
-- SELECT COUNT(*) as total_linhas FROM dre_field_mapping WHERE tenant_id IS NULL;
-- Esperado: ~10 linhas

-- 2. Contar semantic_keys únicos no DRE
-- SELECT COUNT(DISTINCT unnest(semantic_keys)) as total_keys 
-- FROM dre_field_mapping 
-- WHERE tenant_id IS NULL;
-- Esperado: ~57 keys (produtos:22 + deducoes:3 + cmv:1 + impostos:5 + comissao:1 + desp_op:21 + nao_op:6)

-- 3. Listar todas as semantic_keys do DRE
-- SELECT DISTINCT unnest(semantic_keys) as semantic_key 
-- FROM dre_field_mapping 
-- WHERE tenant_id IS NULL
-- ORDER BY semantic_key;

-- 4. Verificar polaridade (is_deductive)
-- SELECT dre_line_code, dre_line_label, is_deductive
-- FROM dre_field_mapping 
-- WHERE tenant_id IS NULL
-- ORDER BY dre_line_code;
-- Vendas Brutas e Receitas Não Op: is_deductive = FALSE
-- Devoluções, Descontos, CMV, Impostos, Comissões, Despesas: is_deductive = TRUE
