-- =====================================================
-- SCRIPT DE MAPEAMENTO COMPLETO - BALANÇO PATRIMONIAL
-- =====================================================
-- Total de linhas: ~31 linhas completas do Balanço
-- Inclui: Ativo Circulante, Ativo Não Circulante, 
--         Passivo Circulante, Passivo Não Circulante,
--         Patrimônio Líquido
-- =====================================================

-- LIMPAR MAPEAMENTOS EXISTENTES (se quiser recomeçar)
-- DELETE FROM balance_sheet_field_mapping WHERE tenant_id IS NULL;

-- =====================================================
-- 1. ATIVO CIRCULANTE
-- =====================================================

-- 1.1.1 Caixa e Equivalentes de Caixa (✅ JÁ MAPEADO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('1.1.1', 'Caixa e Equivalentes de Caixa', ARRAY[
  'caixa_1', 'caixa_2', 'caixa_3', 'caixa_4', 'caixa_5', 'caixa_6',
  'banco_conta_1', 'banco_conta_2', 'banco_conta_3', 'banco_conta_4', 'banco_conta_5', 'banco_conta_6',
  'banco_aplicacao_1', 'banco_aplicacao_2', 'banco_aplicacao_3'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- 1.1.2 Contas a Receber - Curto Prazo (✅ JÁ MAPEADO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('1.1.2', 'Contas a Receber - Curto Prazo', ARRAY[
  'receber_cp_cliente_1', 'receber_cp_cliente_2', 
  'receber_cp_outro_1', 'receber_cp_outro_2'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- 1.1.3 Estoques (✅ JÁ MAPEADO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('1.1.3', 'Estoques', ARRAY[
  'estoque_materia_prima_1', 'estoque_materia_prima_2', 'estoque_materia_prima_3', 
  'estoque_materia_prima_4', 'estoque_materia_prima_5', 'estoque_materia_prima_6',
  'estoque_materia_prima_7', 'estoque_materia_prima_8', 'estoque_materia_prima_9', 'estoque_materia_prima_10',
  'estoque_outro_1', 'estoque_outro_2',
  'estoque_produto_acabado_1', 'estoque_produto_acabado_2', 'estoque_produto_acabado_3',
  'estoque_produto_acabado_4', 'estoque_produto_acabado_5', 'estoque_produto_acabado_6',
  'estoque_produto_acabado_7', 'estoque_produto_acabado_8', 'estoque_produto_acabado_9',
  'estoque_produto_acabado_10', 'estoque_produto_acabado_11', 'estoque_produto_acabado_12'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- =====================================================
-- 2. ATIVO NÃO CIRCULANTE
-- =====================================================

-- 1.2.1 Contas a Receber - Longo Prazo (❌ NOVO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('1.2.1', 'Contas a Receber - Longo Prazo', ARRAY[
  'receber_lp_cliente_1', 
  'receber_lp_outro_1', 
  'receber_lp_outro_2'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- 1.2.2 Imobilizado (❌ NOVO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('1.2.2', 'Imobilizado', ARRAY[
  'imobilizado_veiculo_1', 'imobilizado_veiculo_2', 'imobilizado_veiculo_3',
  'imobilizado_maquina_1', 'imobilizado_maquina_2', 'imobilizado_maquina_3', 'imobilizado_maquina_4',
  'imobilizado_movel_1', 'imobilizado_movel_2',
  'imobilizado_outro_1', 'imobilizado_outro_2', 'imobilizado_outro_3',
  'imobilizado_outro_4', 'imobilizado_outro_5', 'imobilizado_outro_6',
  'imobilizado_outro_7', 'imobilizado_outro_8', 'imobilizado_outro_9'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- =====================================================
-- 3. PASSIVO CIRCULANTE
-- =====================================================

-- 2.1.1 Contas a Pagar - Curto Prazo (✅ JÁ MAPEADO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('2.1.1', 'Contas a Pagar - Curto Prazo', ARRAY[
  'pagar_cp_fornecedor_1', 
  'pagar_cp_emprestimo_1', 
  'pagar_cp_folha_1', 
  'pagar_cp_outro_1'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- =====================================================
-- 4. PASSIVO NÃO CIRCULANTE
-- =====================================================

-- 2.2.1 Contas a Pagar - Longo Prazo (✅ JÁ MAPEADO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('2.2.1', 'Contas a Pagar - Longo Prazo', ARRAY[
  'pagar_lp_fornecedor_1', 
  'pagar_lp_emprestimo_1', 
  'pagar_lp_imposto_1', 
  'pagar_lp_folha_2'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- =====================================================
-- 5. PATRIMÔNIO LÍQUIDO (❌ NOVOS - CRÍTICOS)
-- =====================================================

-- 2.3.1 Capital Social (❌ NOVO - CRÍTICO)
-- Nota: Ainda não temos semantic_key no migration plan
-- Vamos adicionar como patrimonio_capital_1
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('2.3.1', 'Capital Social', ARRAY[
  'patrimonio_capital_1'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- 2.3.2 Reservas de Lucros (❌ NOVO)
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('2.3.2', 'Reservas de Lucros', ARRAY[
  'patrimonio_reservas_1'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- 2.3.3 Lucros/Prejuízos Acumulados (❌ NOVO - CRÍTICO)
-- Nota: Este é um campo CALCULATED que vem do resultado do DRE
-- Mas precisa estar mapeado para o Balanço fechar
INSERT INTO balance_sheet_field_mapping (line_code, line_label, semantic_keys, tenant_id)
VALUES ('2.3.3', 'Lucros/Prejuízos Acumulados', ARRAY[
  'patrimonio_lucros_acumulados'
], NULL)
ON CONFLICT (line_code, COALESCE(tenant_id, -1)) 
DO UPDATE SET semantic_keys = EXCLUDED.semantic_keys;

-- =====================================================
-- VERIFICAÇÃO FINAL
-- =====================================================
-- Execute estas queries para verificar:

-- 1. Contar linhas mapeadas no Balanço
-- SELECT COUNT(*) as total_linhas FROM balance_sheet_field_mapping WHERE tenant_id IS NULL;
-- Esperado: ~10 linhas

-- 2. Contar semantic_keys únicos no Balanço
-- SELECT COUNT(DISTINCT unnest(semantic_keys)) as total_keys 
-- FROM balance_sheet_field_mapping 
-- WHERE tenant_id IS NULL;
-- Esperado: ~67 keys (caixa:15 + receber:7 + estoque:24 + pagar:8 + imobilizado:18 + patrimonio:3)

-- 3. Listar todas as semantic_keys do Balanço
-- SELECT DISTINCT unnest(semantic_keys) as semantic_key 
-- FROM balance_sheet_field_mapping 
-- WHERE tenant_id IS NULL
-- ORDER BY semantic_key;
