-- =====================================================
-- POPULAR MAPEAMENTO DO BALANÇO PATRIMONIAL
-- Data: 2025-01-17
-- Objetivo: Criar mapeamento default (tenant_id = NULL)
-- =====================================================

-- Limpar tabela antes de popular
TRUNCATE TABLE balance_sheet_field_mapping;

-- =====================================================
-- 1. ATIVO CIRCULANTE
-- =====================================================

-- 1.1. Caixa e Equivalentes
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.1.1',
  'Caixa e Equivalentes de Caixa',
  ARRAY['caixa_1', 'caixa_2', 'caixa_3', 'caixa_4', 'caixa_5', 'caixa_6', 'banco_conta_1', 'banco_conta_2', 'banco_conta_3', 'banco_conta_4', 'banco_conta_5', 'banco_conta_6', 'banco_aplicacao_1', 'banco_aplicacao_2', 'banco_aplicacao_3'],
  'SUM',
  1
);

-- 1.2. Contas a Receber (Curto Prazo)
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.1.2',
  'Contas a Receber (Curto Prazo)',
  ARRAY['receber_cp_cliente_1', 'receber_cp_cliente_2', 'receber_cp_outro_1', 'receber_cp_outro_2'],
  'SUM',
  2
);

-- 1.3. Estoques
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.1.3',
  'Estoques',
  ARRAY[
    'estoque_materia_prima_1', 'estoque_materia_prima_2', 'estoque_materia_prima_3', 'estoque_materia_prima_4',
    'estoque_materia_prima_5', 'estoque_materia_prima_6', 'estoque_materia_prima_7', 'estoque_materia_prima_8',
    'estoque_materia_prima_9', 'estoque_materia_prima_10', 'estoque_produto_acabado_1', 'estoque_produto_acabado_2',
    'estoque_produto_acabado_3', 'estoque_produto_acabado_4', 'estoque_produto_acabado_5', 'estoque_produto_acabado_6',
    'estoque_produto_acabado_7', 'estoque_produto_acabado_8', 'estoque_produto_acabado_9', 'estoque_produto_acabado_10',
    'estoque_produto_acabado_11', 'estoque_produto_acabado_12', 'estoque_outro_1', 'estoque_outro_2'
  ],
  'SUM',
  3
);

-- =====================================================
-- 2. ATIVO NÃO CIRCULANTE
-- =====================================================

-- 2.1. Contas a Receber (Longo Prazo)
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.2.1',
  'Contas a Receber (Longo Prazo)',
  ARRAY['receber_lp_cliente_1', 'receber_lp_outro_1', 'receber_lp_outro_2'],
  'SUM',
  4
);

-- 2.2. Imobilizado
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '1.2.2',
  'Imobilizado',
  ARRAY[
    'imobilizado_veiculo_1', 'imobilizado_veiculo_2', 'imobilizado_veiculo_3',
    'imobilizado_maquina_1', 'imobilizado_maquina_2', 'imobilizado_maquina_3', 'imobilizado_maquina_4',
    'imobilizado_movel_1', 'imobilizado_movel_2',
    'imobilizado_outro_1', 'imobilizado_outro_2', 'imobilizado_outro_3', 'imobilizado_outro_4',
    'imobilizado_outro_5', 'imobilizado_outro_6', 'imobilizado_outro_7', 'imobilizado_outro_8', 'imobilizado_outro_9'
  ],
  'SUM',
  5
);

-- =====================================================
-- 3. PASSIVO CIRCULANTE
-- =====================================================

-- 3.1. Contas a Pagar (Curto Prazo)
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '2.1.1',
  'Contas a Pagar (Curto Prazo)',
  ARRAY['pagar_cp_fornecedor_1', 'pagar_cp_emprestimo_1', 'pagar_cp_folha_1', 'pagar_cp_outro_1'],
  'SUM',
  6
);

-- =====================================================
-- 4. PASSIVO NÃO CIRCULANTE
-- =====================================================

-- 4.1. Contas a Pagar (Longo Prazo)
INSERT INTO balance_sheet_field_mapping (
  tenant_id, balance_line_code, balance_line_label, semantic_keys, aggregation_type, display_order
) VALUES (
  NULL,
  '2.2.1',
  'Contas a Pagar (Longo Prazo)',
  ARRAY['pagar_lp_fornecedor_1', 'pagar_lp_emprestimo_1', 'pagar_lp_imposto_1', 'pagar_lp_folha_2'],
  'SUM',
  7
);

-- =====================================================
-- 5. PATRIMÔNIO LÍQUIDO
-- =====================================================

-- Nota: Campos de PL ainda não existem no banco
-- Serão criados quando implementarmos os "campos faltantes"
-- Por enquanto, deixamos placeholders vazios

-- Verificar resultado
SELECT 
  'MAPEAMENTO CRIADO' as status,
  COUNT(*) as total_linhas,
  SUM(array_length(semantic_keys, 1)) as total_semantic_keys_mapeados
FROM balance_sheet_field_mapping;

-- Visualizar mapeamento
SELECT 
  balance_line_code,
  balance_line_label,
  array_length(semantic_keys, 1) as qtd_keys,
  semantic_keys
FROM balance_sheet_field_mapping
ORDER BY display_order;
