-- =====================================================
-- MIGRAÇÃO SEGURA: Semantic Keys Específicos → Genéricos
-- Data: 18/11/2025
-- Estratégia: Two-Phase Rename para evitar conflitos UNIQUE
-- =====================================================

-- PARTE 1: BACKUP (já criado anteriormente)
-- manual_fields_backup_20251118

-- =====================================================
-- PARTE 2: MIGRAÇÃO EM DUAS FASES
-- =====================================================

BEGIN;

-- ==================================================
-- FASE 1: Adicionar prefixo temporário __tmp__
-- ==================================================

-- 1. CAIXA_BANCOS
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_principal';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_cofre';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_loja_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_loja_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'caixa_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cc_bradesco';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cc_itau';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cc_santander';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'banco_do_brasil';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'banco_bradesco';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'banco_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'banco_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'baanco_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'aplicacao_santander';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'aplicacao_bradesco';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'aplicacao_itau';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'total_de_caixas';

-- 2. CONTAS_RECEBER
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_cp_clientes';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_cp_inadimplentes';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_cp_emprestimos_concedidos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_cp_venda_de_imobilizado';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_lp_clientes';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_lp_emprestimos_concedidos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cr_lp_venda_de_imobilizado';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'contas_a_receber_curto_prazo_ate_365_dias';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'contas_a_receber_longo_prazo_de_365_dias';

-- 3. CONTAS_PAGAR
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_cp_fornecedores';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_cp_emprest_financ';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_cp_impostos_folha_de_pgt';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_cp_atrasadas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_lp_fornecedores';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_lp_emprest_financ';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_lp_impostos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cp_lp_impostos_folha_de_pgt';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'contas_a_pagar_curto_prazo_ate_365_dias';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'contas_a_pagar_longo_prazo_mais_de_365_dias';

-- 4. RECEITAS
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'bolo_simples';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'bolo_decorado';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'brigadeiros_gourmet';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'docinhos_finos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'macarons';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'pao_frances';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'pao_de_forma';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'pizzas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'tortas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'quiches_e_empadas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'salgados_fritos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'sanduiches';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cafe_expresso';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'refrigerantes';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'sucos_naturais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_1_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_1_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_1_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_2_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_2_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'produto_2_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'juros_cobrados';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'multas_cobradas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'outras_receitas_nao_operacionais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'descontos_concedidos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'devolucoes_de_vendas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'impostos_sobre_venda' AND tab_name = 'RECEITAS';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'bolos_e_tortas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'confeitaria_fina';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'paes_e_salgados';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'bebidas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'outros_produtos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_01';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_02';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_03';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_04';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_05';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'receitas_de_vendas' AND field_type = 'COMPOSITE';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'receitas_de_vendas' AND field_type = 'MONEY';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'receitas_nao_operacionais';

-- 5. CUSTOS_VARIAVEIS
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cmv';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'simples_nacional';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'icms';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'pis';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'cofins';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'comissoes_sobre_venda';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'impostos_sobre_venda' AND tab_name = 'CUSTOS_VARIAVEIS';

-- 6. DESPESAS
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'salarios_e_encargos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesas_administrativas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'aluguel' AND field_type = 'MONEY';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'aluguel' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'energia_eletrica';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'agua_e_esgoto';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'telefone_e_internet';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'combustivel';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'manutencao_e_reparos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'material_de_escritorio';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'marketing_e_publicidade';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'juros_pagos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'multas_pagas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'outras_despesas_nao_operacionais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_01';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_02';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_03';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_04';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_05';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_06';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_07';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_08';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_09';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesa_10';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'salarios' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'energia' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesas_operacionais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesas_nao_operacionais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'despesas_totais';

-- 7. ESTOQUES
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'farinha_de_trigo';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'farinha_integral';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'acucar_cristal';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'acucar_refinado';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'leite_integral';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'ovos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'manteiga';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'margarina';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'fermento_biologico';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'ingredientes_especiais';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'embalagens';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'material_de_limpeza';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_a1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_a2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_a3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_b1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_b2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_b3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_c1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_c2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_c3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_d1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_d2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_d3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'farinhas_e_graos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'acucares_e_gorduras';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'laticinios_e_ovos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'outros_insumos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_a';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_b';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_c';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'categoria_d';

-- 8. IMOBILIZADO
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'utilitario';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'van_de_entregas';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'moto_delivery';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'batedeira_industrial';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'forno_industrial';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'masseira';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'freezers_e_refrigeradores';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'balcoes_de_atendimento';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'estantes_e_prateleiras';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_1_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_1_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_1_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_2_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_2_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_2_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_3_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_3_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'item_3_3';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'veiculos';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'equipamentos_de_producao';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'moveis_e_utensilios';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'grupo_1';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'grupo_2';
UPDATE manual_fields SET semantic_key = '__tmp__' || semantic_key WHERE semantic_key = 'grupo_3';

-- Verificar Fase 1
SELECT 
  'FASE 1 COMPLETA' as status,
  COUNT(*) FILTER (WHERE semantic_key LIKE '__tmp__%') as campos_temporarios,
  COUNT(*) as total_campos
FROM manual_fields;

-- ==================================================
-- FASE 2: Renomear de __tmp__old para new
-- ==================================================

-- [CONTINUA NO PRÓXIMO ARQUIVO...]
-- ==================================================
-- FASE 2: Renomear de __tmp__old para new
-- ==================================================

-- 1. CAIXA_BANCOS
UPDATE manual_fields SET semantic_key = 'caixa_1' WHERE semantic_key = '__tmp__caixa_principal';
UPDATE manual_fields SET semantic_key = 'caixa_2' WHERE semantic_key = '__tmp__caixa_cofre';
UPDATE manual_fields SET semantic_key = 'caixa_3' WHERE semantic_key = '__tmp__caixa_loja_1';
UPDATE manual_fields SET semantic_key = 'caixa_4' WHERE semantic_key = '__tmp__caixa_loja_2';
UPDATE manual_fields SET semantic_key = 'caixa_5' WHERE semantic_key = '__tmp__caixa_1';
UPDATE manual_fields SET semantic_key = 'caixa_6' WHERE semantic_key = '__tmp__caixa_2';
UPDATE manual_fields SET semantic_key = 'banco_conta_1' WHERE semantic_key = '__tmp__cc_bradesco';
UPDATE manual_fields SET semantic_key = 'banco_conta_2' WHERE semantic_key = '__tmp__cc_itau';
UPDATE manual_fields SET semantic_key = 'banco_conta_3' WHERE semantic_key = '__tmp__cc_santander';
UPDATE manual_fields SET semantic_key = 'grupo_banco_1' WHERE semantic_key = '__tmp__banco_do_brasil';
UPDATE manual_fields SET semantic_key = 'grupo_banco_2' WHERE semantic_key = '__tmp__banco_bradesco';
UPDATE manual_fields SET semantic_key = 'banco_conta_4' WHERE semantic_key = '__tmp__banco_1';
UPDATE manual_fields SET semantic_key = 'banco_conta_5' WHERE semantic_key = '__tmp__banco_2';
UPDATE manual_fields SET semantic_key = 'banco_conta_6' WHERE semantic_key = '__tmp__baanco_3';
UPDATE manual_fields SET semantic_key = 'banco_aplicacao_1' WHERE semantic_key = '__tmp__aplicacao_santander';
UPDATE manual_fields SET semantic_key = 'banco_aplicacao_2' WHERE semantic_key = '__tmp__aplicacao_bradesco';
UPDATE manual_fields SET semantic_key = 'banco_aplicacao_3' WHERE semantic_key = '__tmp__aplicacao_itau';
UPDATE manual_fields SET semantic_key = 'total_caixas_bancos' WHERE semantic_key = '__tmp__total_de_caixas';

-- 2. CONTAS_RECEBER
UPDATE manual_fields SET semantic_key = 'receber_cp_cliente_1' WHERE semantic_key = '__tmp__cr_cp_clientes';
UPDATE manual_fields SET semantic_key = 'receber_cp_cliente_2' WHERE semantic_key = '__tmp__cr_cp_inadimplentes';
UPDATE manual_fields SET semantic_key = 'receber_cp_outro_1' WHERE semantic_key = '__tmp__cr_cp_emprestimos_concedidos';
UPDATE manual_fields SET semantic_key = 'receber_cp_outro_2' WHERE semantic_key = '__tmp__cr_cp_venda_de_imobilizado';
UPDATE manual_fields SET semantic_key = 'receber_lp_cliente_1' WHERE semantic_key = '__tmp__cr_lp_clientes';
UPDATE manual_fields SET semantic_key = 'receber_lp_outro_1' WHERE semantic_key = '__tmp__cr_lp_emprestimos_concedidos';
UPDATE manual_fields SET semantic_key = 'receber_lp_outro_2' WHERE semantic_key = '__tmp__cr_lp_venda_de_imobilizado';
UPDATE manual_fields SET semantic_key = 'total_receber_cp' WHERE semantic_key = '__tmp__contas_a_receber_curto_prazo_ate_365_dias';
UPDATE manual_fields SET semantic_key = 'total_receber_lp' WHERE semantic_key = '__tmp__contas_a_receber_longo_prazo_de_365_dias';

-- 3. CONTAS_PAGAR
UPDATE manual_fields SET semantic_key = 'pagar_cp_fornecedor_1' WHERE semantic_key = '__tmp__cp_cp_fornecedores';
UPDATE manual_fields SET semantic_key = 'pagar_cp_emprestimo_1' WHERE semantic_key = '__tmp__cp_cp_emprest_financ';
UPDATE manual_fields SET semantic_key = 'pagar_cp_folha_1' WHERE semantic_key = '__tmp__cp_cp_impostos_folha_de_pgt';
UPDATE manual_fields SET semantic_key = 'pagar_cp_outro_1' WHERE semantic_key = '__tmp__cp_cp_atrasadas';
UPDATE manual_fields SET semantic_key = 'pagar_lp_fornecedor_1' WHERE semantic_key = '__tmp__cp_lp_fornecedores';
UPDATE manual_fields SET semantic_key = 'pagar_lp_emprestimo_1' WHERE semantic_key = '__tmp__cp_lp_emprest_financ';
UPDATE manual_fields SET semantic_key = 'pagar_lp_imposto_1' WHERE semantic_key = '__tmp__cp_lp_impostos';
UPDATE manual_fields SET semantic_key = 'pagar_lp_folha_2' WHERE semantic_key = '__tmp__cp_lp_impostos_folha_de_pgt';
UPDATE manual_fields SET semantic_key = 'total_pagar_cp' WHERE semantic_key = '__tmp__contas_a_pagar_curto_prazo_ate_365_dias';
UPDATE manual_fields SET semantic_key = 'total_pagar_lp' WHERE semantic_key = '__tmp__contas_a_pagar_longo_prazo_mais_de_365_dias';

-- 4. RECEITAS
UPDATE manual_fields SET semantic_key = 'receita_produto_1' WHERE semantic_key = '__tmp__bolo_simples';
UPDATE manual_fields SET semantic_key = 'receita_produto_2' WHERE semantic_key = '__tmp__bolo_decorado';
UPDATE manual_fields SET semantic_key = 'receita_produto_3' WHERE semantic_key = '__tmp__brigadeiros_gourmet';
UPDATE manual_fields SET semantic_key = 'receita_produto_4' WHERE semantic_key = '__tmp__docinhos_finos';
UPDATE manual_fields SET semantic_key = 'receita_produto_5' WHERE semantic_key = '__tmp__macarons';
UPDATE manual_fields SET semantic_key = 'receita_produto_6' WHERE semantic_key = '__tmp__pao_frances';
UPDATE manual_fields SET semantic_key = 'receita_produto_7' WHERE semantic_key = '__tmp__pao_de_forma';
UPDATE manual_fields SET semantic_key = 'receita_produto_8' WHERE semantic_key = '__tmp__pizzas';
UPDATE manual_fields SET semantic_key = 'receita_produto_9' WHERE semantic_key = '__tmp__tortas';
UPDATE manual_fields SET semantic_key = 'receita_produto_10' WHERE semantic_key = '__tmp__quiches_e_empadas';
UPDATE manual_fields SET semantic_key = 'receita_produto_11' WHERE semantic_key = '__tmp__salgados_fritos';
UPDATE manual_fields SET semantic_key = 'receita_produto_12' WHERE semantic_key = '__tmp__sanduiches';
UPDATE manual_fields SET semantic_key = 'receita_produto_13' WHERE semantic_key = '__tmp__cafe_expresso';
UPDATE manual_fields SET semantic_key = 'receita_produto_14' WHERE semantic_key = '__tmp__refrigerantes';
UPDATE manual_fields SET semantic_key = 'receita_produto_15' WHERE semantic_key = '__tmp__sucos_naturais';
UPDATE manual_fields SET semantic_key = 'receita_produto_16' WHERE semantic_key = '__tmp__produto_1_1';
UPDATE manual_fields SET semantic_key = 'receita_produto_17' WHERE semantic_key = '__tmp__produto_1_2';
UPDATE manual_fields SET semantic_key = 'receita_produto_18' WHERE semantic_key = '__tmp__produto_1_3';
UPDATE manual_fields SET semantic_key = 'receita_produto_19' WHERE semantic_key = '__tmp__produto_2_1';
UPDATE manual_fields SET semantic_key = 'receita_produto_20' WHERE semantic_key = '__tmp__produto_2_2';
UPDATE manual_fields SET semantic_key = 'receita_produto_21' WHERE semantic_key = '__tmp__produto_2_3';
UPDATE manual_fields SET semantic_key = 'receita_nao_op_1' WHERE semantic_key = '__tmp__juros_cobrados';
UPDATE manual_fields SET semantic_key = 'receita_nao_op_2' WHERE semantic_key = '__tmp__multas_cobradas';
UPDATE manual_fields SET semantic_key = 'receita_nao_op_3' WHERE semantic_key = '__tmp__outras_receitas_nao_operacionais';
UPDATE manual_fields SET semantic_key = 'receita_deducao_1' WHERE semantic_key = '__tmp__descontos_concedidos';
UPDATE manual_fields SET semantic_key = 'receita_deducao_2' WHERE semantic_key = '__tmp__devolucoes_de_vendas';
UPDATE manual_fields SET semantic_key = 'receita_deducao_3' WHERE semantic_key = '__tmp__impostos_sobre_venda' AND tab_name = 'RECEITAS';
UPDATE manual_fields SET semantic_key = 'grupo_produto_1' WHERE semantic_key = '__tmp__bolos_e_tortas';
UPDATE manual_fields SET semantic_key = 'grupo_produto_2' WHERE semantic_key = '__tmp__confeitaria_fina';
UPDATE manual_fields SET semantic_key = 'grupo_produto_3' WHERE semantic_key = '__tmp__paes_e_salgados';
UPDATE manual_fields SET semantic_key = 'grupo_produto_4' WHERE semantic_key = '__tmp__bebidas';
UPDATE manual_fields SET semantic_key = 'grupo_produto_5' WHERE semantic_key = '__tmp__outros_produtos';
UPDATE manual_fields SET semantic_key = 'grupo_produto_6' WHERE semantic_key = '__tmp__categoria_01';
UPDATE manual_fields SET semantic_key = 'grupo_produto_7' WHERE semantic_key = '__tmp__categoria_02';
UPDATE manual_fields SET semantic_key = 'grupo_produto_8' WHERE semantic_key = '__tmp__categoria_03';
UPDATE manual_fields SET semantic_key = 'grupo_produto_9' WHERE semantic_key = '__tmp__categoria_04';
UPDATE manual_fields SET semantic_key = 'grupo_produto_10' WHERE semantic_key = '__tmp__categoria_05';
UPDATE manual_fields SET semantic_key = 'grupo_receitas_vendas' WHERE semantic_key = '__tmp__receitas_de_vendas' AND field_type = 'COMPOSITE';
UPDATE manual_fields SET semantic_key = 'receita_produto_22' WHERE semantic_key = '__tmp__receitas_de_vendas' AND field_type = 'MONEY';
UPDATE manual_fields SET semantic_key = 'grupo_receitas_nao_op' WHERE semantic_key = '__tmp__receitas_nao_operacionais';

-- 5. CUSTOS_VARIAVEIS
UPDATE manual_fields SET semantic_key = 'custo_cmv_1' WHERE semantic_key = '__tmp__cmv';
UPDATE manual_fields SET semantic_key = 'custo_imposto_1' WHERE semantic_key = '__tmp__simples_nacional';
UPDATE manual_fields SET semantic_key = 'custo_imposto_2' WHERE semantic_key = '__tmp__icms';
UPDATE manual_fields SET semantic_key = 'custo_imposto_3' WHERE semantic_key = '__tmp__pis';
UPDATE manual_fields SET semantic_key = 'custo_imposto_4' WHERE semantic_key = '__tmp__cofins';
UPDATE manual_fields SET semantic_key = 'custo_comissao_1' WHERE semantic_key = '__tmp__comissoes_sobre_venda';
UPDATE manual_fields SET semantic_key = 'total_impostos_venda' WHERE semantic_key = '__tmp__impostos_sobre_venda' AND tab_name = 'CUSTOS_VARIAVEIS';

-- 6. DESPESAS
UPDATE manual_fields SET semantic_key = 'despesa_admin_1' WHERE semantic_key = '__tmp__salarios_e_encargos';
UPDATE manual_fields SET semantic_key = 'despesa_admin_2' WHERE semantic_key = '__tmp__despesas_administrativas';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_1' WHERE semantic_key = '__tmp__aluguel' AND field_type = 'MONEY';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_2' WHERE semantic_key = '__tmp__aluguel' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_3' WHERE semantic_key = '__tmp__energia_eletrica';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_4' WHERE semantic_key = '__tmp__agua_e_esgoto';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_5' WHERE semantic_key = '__tmp__telefone_e_internet';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_6' WHERE semantic_key = '__tmp__combustivel';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_7' WHERE semantic_key = '__tmp__manutencao_e_reparos';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_8' WHERE semantic_key = '__tmp__material_de_escritorio';
UPDATE manual_fields SET semantic_key = 'despesa_comercial_1' WHERE semantic_key = '__tmp__marketing_e_publicidade';
UPDATE manual_fields SET semantic_key = 'despesa_nao_op_1' WHERE semantic_key = '__tmp__juros_pagos';
UPDATE manual_fields SET semantic_key = 'despesa_nao_op_2' WHERE semantic_key = '__tmp__multas_pagas';
UPDATE manual_fields SET semantic_key = 'despesa_nao_op_3' WHERE semantic_key = '__tmp__outras_despesas_nao_operacionais';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_9' WHERE semantic_key = '__tmp__despesa_01';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_10' WHERE semantic_key = '__tmp__despesa_02';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_11' WHERE semantic_key = '__tmp__despesa_03';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_12' WHERE semantic_key = '__tmp__despesa_04';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_13' WHERE semantic_key = '__tmp__despesa_05';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_14' WHERE semantic_key = '__tmp__despesa_06';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_15' WHERE semantic_key = '__tmp__despesa_07';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_16' WHERE semantic_key = '__tmp__despesa_08';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_17' WHERE semantic_key = '__tmp__despesa_09';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_18' WHERE semantic_key = '__tmp__despesa_10';
UPDATE manual_fields SET semantic_key = 'despesa_admin_3' WHERE semantic_key = '__tmp__salarios' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = 'despesa_operacional_19' WHERE semantic_key = '__tmp__energia' AND field_type = 'currency';
UPDATE manual_fields SET semantic_key = 'grupo_despesa_op' WHERE semantic_key = '__tmp__despesas_operacionais';
UPDATE manual_fields SET semantic_key = 'grupo_despesa_nao_op' WHERE semantic_key = '__tmp__despesas_nao_operacionais';
UPDATE manual_fields SET semantic_key = 'total_despesas' WHERE semantic_key = '__tmp__despesas_totais';

-- 7. ESTOQUES
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_1' WHERE semantic_key = '__tmp__farinha_de_trigo';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_2' WHERE semantic_key = '__tmp__farinha_integral';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_3' WHERE semantic_key = '__tmp__acucar_cristal';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_4' WHERE semantic_key = '__tmp__acucar_refinado';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_5' WHERE semantic_key = '__tmp__leite_integral';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_6' WHERE semantic_key = '__tmp__ovos';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_7' WHERE semantic_key = '__tmp__manteiga';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_8' WHERE semantic_key = '__tmp__margarina';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_9' WHERE semantic_key = '__tmp__fermento_biologico';
UPDATE manual_fields SET semantic_key = 'estoque_materia_prima_10' WHERE semantic_key = '__tmp__ingredientes_especiais';
UPDATE manual_fields SET semantic_key = 'estoque_outro_1' WHERE semantic_key = '__tmp__embalagens';
UPDATE manual_fields SET semantic_key = 'estoque_outro_2' WHERE semantic_key = '__tmp__material_de_limpeza';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_1' WHERE semantic_key = '__tmp__item_a1';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_2' WHERE semantic_key = '__tmp__item_a2';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_3' WHERE semantic_key = '__tmp__item_a3';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_4' WHERE semantic_key = '__tmp__item_b1';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_5' WHERE semantic_key = '__tmp__item_b2';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_6' WHERE semantic_key = '__tmp__item_b3';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_7' WHERE semantic_key = '__tmp__item_c1';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_8' WHERE semantic_key = '__tmp__item_c2';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_9' WHERE semantic_key = '__tmp__item_c3';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_10' WHERE semantic_key = '__tmp__item_d1';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_11' WHERE semantic_key = '__tmp__item_d2';
UPDATE manual_fields SET semantic_key = 'estoque_produto_acabado_12' WHERE semantic_key = '__tmp__item_d3';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_1' WHERE semantic_key = '__tmp__farinhas_e_graos';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_2' WHERE semantic_key = '__tmp__acucares_e_gorduras';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_3' WHERE semantic_key = '__tmp__laticinios_e_ovos';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_4' WHERE semantic_key = '__tmp__outros_insumos';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_5' WHERE semantic_key = '__tmp__categoria_a';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_6' WHERE semantic_key = '__tmp__categoria_b';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_7' WHERE semantic_key = '__tmp__categoria_c';
UPDATE manual_fields SET semantic_key = 'grupo_estoque_8' WHERE semantic_key = '__tmp__categoria_d';

-- 8. IMOBILIZADO
UPDATE manual_fields SET semantic_key = 'imobilizado_veiculo_1' WHERE semantic_key = '__tmp__utilitario';
UPDATE manual_fields SET semantic_key = 'imobilizado_veiculo_2' WHERE semantic_key = '__tmp__van_de_entregas';
UPDATE manual_fields SET semantic_key = 'imobilizado_veiculo_3' WHERE semantic_key = '__tmp__moto_delivery';
UPDATE manual_fields SET semantic_key = 'imobilizado_maquina_1' WHERE semantic_key = '__tmp__batedeira_industrial';
UPDATE manual_fields SET semantic_key = 'imobilizado_maquina_2' WHERE semantic_key = '__tmp__forno_industrial';
UPDATE manual_fields SET semantic_key = 'imobilizado_maquina_3' WHERE semantic_key = '__tmp__masseira';
UPDATE manual_fields SET semantic_key = 'imobilizado_maquina_4' WHERE semantic_key = '__tmp__freezers_e_refrigeradores';
UPDATE manual_fields SET semantic_key = 'imobilizado_movel_1' WHERE semantic_key = '__tmp__balcoes_de_atendimento';
UPDATE manual_fields SET semantic_key = 'imobilizado_movel_2' WHERE semantic_key = '__tmp__estantes_e_prateleiras';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_1' WHERE semantic_key = '__tmp__item_1_1';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_2' WHERE semantic_key = '__tmp__item_1_2';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_3' WHERE semantic_key = '__tmp__item_1_3';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_4' WHERE semantic_key = '__tmp__item_2_1';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_5' WHERE semantic_key = '__tmp__item_2_2';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_6' WHERE semantic_key = '__tmp__item_2_3';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_7' WHERE semantic_key = '__tmp__item_3_1';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_8' WHERE semantic_key = '__tmp__item_3_2';
UPDATE manual_fields SET semantic_key = 'imobilizado_outro_9' WHERE semantic_key = '__tmp__item_3_3';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_1' WHERE semantic_key = '__tmp__veiculos';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_2' WHERE semantic_key = '__tmp__equipamentos_de_producao';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_3' WHERE semantic_key = '__tmp__moveis_e_utensilios';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_4' WHERE semantic_key = '__tmp__grupo_1';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_5' WHERE semantic_key = '__tmp__grupo_2';
UPDATE manual_fields SET semantic_key = 'grupo_imobilizado_6' WHERE semantic_key = '__tmp__grupo_3';

-- Verificar resultado final
SELECT 
  'MIGRAÇÃO COMPLETA' as status,
  COUNT(*) FILTER (WHERE semantic_key LIKE '__tmp__%') as campos_temporarios_restantes,
  COUNT(*) FILTER (WHERE semantic_key NOT LIKE '__tmp__%') as campos_migrados,
  COUNT(*) as total_campos
FROM manual_fields;

-- Commit final
COMMIT;
