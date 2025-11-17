-- =====================================================
-- POPULAR MAPEAMENTO DO DRE
-- Data: 2025-01-17
-- Objetivo: Criar mapeamento default (tenant_id = NULL)
-- =====================================================

-- Limpar tabela antes de popular
TRUNCATE TABLE dre_field_mapping;

-- =====================================================
-- 1. RECEITAS
-- =====================================================

-- 1.1. Receita Bruta de Vendas
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.1',
  'Receita Bruta de Vendas',
  ARRAY[
    'receita_produto_1', 'receita_produto_2', 'receita_produto_3', 'receita_produto_4', 'receita_produto_5',
    'receita_produto_6', 'receita_produto_7', 'receita_produto_8', 'receita_produto_9', 'receita_produto_10',
    'receita_produto_11', 'receita_produto_12', 'receita_produto_13', 'receita_produto_14', 'receita_produto_15',
    'receita_produto_16', 'receita_produto_17', 'receita_produto_18', 'receita_produto_19', 'receita_produto_20',
    'receita_produto_21', 'receita_produto_22'
  ],
  'SUM',
  1
);

-- 1.2. Deduções da Receita (impostos, devoluções, descontos)
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.2',
  'Deduções da Receita Bruta',
  ARRAY['custo_imposto_1', 'custo_imposto_2', 'custo_imposto_3', 'custo_imposto_4', 'receita_deducao_1', 'receita_deducao_2'],
  'SUM',
  2
);

-- =====================================================
-- 2. CUSTOS
-- =====================================================

-- 2.1. CMV/CPV
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '2.1',
  'Custo dos Produtos/Serviços Vendidos (CMV/CPV)',
  ARRAY['custo_cmv_1'],
  'SUM',
  3
);

-- 2.2. Comissões sobre Vendas
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '2.2',
  'Comissões sobre Vendas',
  ARRAY['custo_comissao_1'],
  'SUM',
  4
);

-- =====================================================
-- 3. DESPESAS OPERACIONAIS
-- =====================================================

-- 3.1. Despesas Administrativas
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '3.1',
  'Despesas Administrativas',
  ARRAY['despesa_admin_1', 'despesa_admin_2', 'despesa_admin_3'],
  'SUM',
  5
);

-- 3.2. Despesas Comerciais
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '3.2',
  'Despesas Comerciais',
  ARRAY['despesa_comercial_1'],
  'SUM',
  6
);

-- 3.3. Despesas Operacionais
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '3.3',
  'Despesas Operacionais',
  ARRAY[
    'despesa_operacional_1', 'despesa_operacional_2', 'despesa_operacional_3', 'despesa_operacional_4',
    'despesa_operacional_5', 'despesa_operacional_6', 'despesa_operacional_7', 'despesa_operacional_8',
    'despesa_operacional_9', 'despesa_operacional_10', 'despesa_operacional_11', 'despesa_operacional_12',
    'despesa_operacional_13', 'despesa_operacional_14', 'despesa_operacional_15', 'despesa_operacional_16',
    'despesa_operacional_17', 'despesa_operacional_18', 'despesa_operacional_19'
  ],
  'SUM',
  7
);

-- =====================================================
-- 4. OUTRAS RECEITAS/DESPESAS
-- =====================================================

-- 4.1. Receitas Não Operacionais
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '4.1',
  'Receitas Não Operacionais',
  ARRAY['receita_nao_op_1', 'receita_nao_op_2', 'receita_nao_op_3'],
  'SUM',
  8
);

-- 4.2. Despesas Não Operacionais
INSERT INTO dre_field_mapping (
  tenant_id, dre_line_code, dre_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '4.2',
  'Despesas Não Operacionais',
  ARRAY['despesa_nao_op_1', 'despesa_nao_op_2', 'despesa_nao_op_3'],
  'SUM',
  9
);

-- Verificar resultado
SELECT 
  'MAPEAMENTO DRE CRIADO' as status,
  COUNT(*) as total_linhas,
  SUM(array_length(semantic_keys, 1)) as total_semantic_keys_mapeados
FROM dre_field_mapping;

-- Visualizar mapeamento
SELECT 
  dre_line_code,
  dre_line_label,
  array_length(semantic_keys, 1) as qtd_keys,
  semantic_keys
FROM dre_field_mapping
ORDER BY display_order;
