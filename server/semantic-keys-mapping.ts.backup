/**
 * FASE 2 - MAPEAMENTO COMPLETO DE SEMANTIC KEYS GENÉRICAS
 * 
 * Migração de keys específicas (pao_frances, bolo_simples) 
 * para keys genéricas (produto_1, produto_2) para suportar multi-tenancy verdadeiro
 * 
 * Total: 112 campos mapeados (100% completo)
 */

export interface SemanticKeyMapping {
  oldKey: string;
  newKey: string;
  label: string;
  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';
  tab: string;
  parentOldKey?: string;
  parentNewKey?: string;
  displayOrder: number;
}

export const SEMANTIC_KEYS_MIGRATION: SemanticKeyMapping[] = [
  // ==========================================
  // ABA 1: VENDAS (14 campos)
  // ==========================================
  {
    oldKey: 'receitas_de_vendas',
    newKey: 'grupo_receitas_1',
    label: 'Receitas de Vendas',
    fieldType: 'COMPOSITE',
    tab: 'VENDAS',
    displayOrder: 10
  },
  {
    oldKey: 'devolucoes_de_vendas',
    newKey: 'deducao_receita_1',
    label: 'Devoluções de Vendas',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 20
  },
  {
    oldKey: 'paes_e_salgados',
    newKey: 'categoria_produto_1',
    label: 'Categoria de Produtos 1',
    fieldType: 'CALCULATED',
    tab: 'VENDAS',
    displayOrder: 30
  },
  {
    oldKey: 'pao_frances',
    newKey: 'produto_1',
    label: 'Produto 1',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 40
  },
  {
    oldKey: 'pao_de_forma',
    newKey: 'produto_2',
    label: 'Produto 2',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 50
  },
  {
    oldKey: 'salgados_fritos',
    newKey: 'produto_3',
    label: 'Produto 3',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 60
  },
  {
    oldKey: 'bolos_e_tortas',
    newKey: 'categoria_produto_2',
    label: 'Categoria de Produtos 2',
    fieldType: 'CALCULATED',
    tab: 'VENDAS',
    displayOrder: 70
  },
  {
    oldKey: 'bolo_simples',
    newKey: 'produto_4',
    label: 'Produto 4',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 80
  },
  {
    oldKey: 'bolo_decorado',
    newKey: 'produto_5',
    label: 'Produto 5',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 90
  },
  {
    oldKey: 'tortas',
    newKey: 'produto_6',
    label: 'Produto 6',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 100
  },
  {
    oldKey: 'confeitaria_fina',
    newKey: 'categoria_produto_3',
    label: 'Categoria de Produtos 3',
    fieldType: 'CALCULATED',
    tab: 'VENDAS',
    displayOrder: 110
  },
  {
    oldKey: 'bebidas',
    newKey: 'categoria_produto_4',
    label: 'Categoria de Produtos 4',
    fieldType: 'CALCULATED',
    tab: 'VENDAS',
    displayOrder: 120
  },
  {
    oldKey: 'outros_produtos',
    newKey: 'categoria_produto_5',
    label: 'Categoria de Produtos 5',
    fieldType: 'CALCULATED',
    tab: 'VENDAS',
    displayOrder: 130
  },
  {
    oldKey: 'receitas_nao_operacionais',
    newKey: 'grupo_receitas_2',
    label: 'Outras Receitas',
    fieldType: 'COMPOSITE',
    tab: 'VENDAS',
    displayOrder: 140
  },

  // ==========================================
  // ABA 2: CUSTOS_SERVICOS (7 campos)
  // ==========================================
  {
    oldKey: 'cmv',
    newKey: 'custo_1',
    label: 'Custo 1',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    displayOrder: 10
  },
  {
    oldKey: 'comissoes_sobre_venda',
    newKey: 'custo_2',
    label: 'Custo 2',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    displayOrder: 20
  },
  {
    oldKey: 'impostos_sobre_venda',
    newKey: 'grupo_impostos_1',
    label: 'Grupo de Impostos 1',
    fieldType: 'CALCULATED',
    tab: 'CUSTOS_SERVICOS',
    displayOrder: 30
  },
  {
    oldKey: 'simples_nacional',
    newKey: 'imposto_1',
    label: 'Imposto 1',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 40
  },
  {
    oldKey: 'icms',
    newKey: 'imposto_2',
    label: 'Imposto 2',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 50
  },
  {
    oldKey: 'pis',
    newKey: 'imposto_3',
    label: 'Imposto 3',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 60
  },
  {
    oldKey: 'cofins',
    newKey: 'imposto_4',
    label: 'Imposto 4',
    fieldType: 'MONEY',
    tab: 'CUSTOS_SERVICOS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 70
  },

  // ==========================================
  // ABA 3: DESPESAS_OPERACIONAIS (10 campos)
  // ==========================================
  {
    oldKey: 'aluguel',
    newKey: 'despesa_1',
    label: 'Despesa 1',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 10
  },
  {
    oldKey: 'energia_eletrica',
    newKey: 'despesa_2',
    label: 'Despesa 2',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 20
  },
  {
    oldKey: 'agua_e_esgoto',
    newKey: 'despesa_3',
    label: 'Despesa 3',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 30
  },
  {
    oldKey: 'telefone_e_internet',
    newKey: 'despesa_4',
    label: 'Despesa 4',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 40
  },
  {
    oldKey: 'salarios_e_encargos',
    newKey: 'despesa_5',
    label: 'Despesa 5',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 50
  },
  {
    oldKey: 'marketing_e_publicidade',
    newKey: 'despesa_6',
    label: 'Despesa 6',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 60
  },
  {
    oldKey: 'manutencao_e_reparos',
    newKey: 'despesa_7',
    label: 'Despesa 7',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 70
  },
  {
    oldKey: 'combustivel',
    newKey: 'despesa_8',
    label: 'Despesa 8',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 80
  },
  {
    oldKey: 'material_de_escritorio',
    newKey: 'despesa_9',
    label: 'Despesa 9',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 90
  },
  {
    oldKey: 'despesas_administrativas',
    newKey: 'despesa_10',
    label: 'Despesa 10',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 100
  },

  // ==========================================
  // ABA 4: ATIVO_PASSIVO - ESTOQUES (16 campos)
  // ==========================================
  {
    oldKey: 'farinhas_e_graos',
    newKey: 'categoria_estoque_1',
    label: 'Categoria de Estoque 1',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 10
  },
  {
    oldKey: 'farinha_de_trigo',
    newKey: 'estoque_1',
    label: 'Estoque 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 20
  },
  {
    oldKey: 'farinha_integral',
    newKey: 'estoque_2',
    label: 'Estoque 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 30
  },
  {
    oldKey: 'fermento_biologico',
    newKey: 'estoque_3',
    label: 'Estoque 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 40
  },
  {
    oldKey: 'laticinios_e_ovos',
    newKey: 'categoria_estoque_2',
    label: 'Categoria de Estoque 2',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 50
  },
  {
    oldKey: 'leite_integral',
    newKey: 'estoque_4',
    label: 'Estoque 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 60
  },
  {
    oldKey: 'ovos',
    newKey: 'estoque_5',
    label: 'Estoque 5',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 70
  },
  {
    oldKey: 'manteiga',
    newKey: 'estoque_6',
    label: 'Estoque 6',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 80
  },
  {
    oldKey: 'acucares_e_gorduras',
    newKey: 'categoria_estoque_3',
    label: 'Categoria de Estoque 3',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 90
  },
  {
    oldKey: 'acucar_refinado',
    newKey: 'estoque_7',
    label: 'Estoque 7',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 100
  },
  {
    oldKey: 'acucar_cristal',
    newKey: 'estoque_8',
    label: 'Estoque 8',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 110
  },
  {
    oldKey: 'margarina',
    newKey: 'estoque_9',
    label: 'Estoque 9',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 120
  },
  {
    oldKey: 'outros_insumos',
    newKey: 'categoria_estoque_4',
    label: 'Categoria de Estoque 4',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 130
  },
  {
    oldKey: 'embalagens',
    newKey: 'estoque_10',
    label: 'Estoque 10',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 140
  },
  {
    oldKey: 'ingredientes_especiais',
    newKey: 'estoque_11',
    label: 'Estoque 11',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 150
  },
  {
    oldKey: 'material_de_limpeza',
    newKey: 'estoque_12',
    label: 'Estoque 12',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 160
  },

  // ==========================================
  // ABA 5: ATIVO_PASSIVO - IMOBILIZADO (12 campos)
  // ==========================================
  {
    oldKey: 'equipamentos_de_producao',
    newKey: 'categoria_imobilizado_1',
    label: 'Categoria de Imobilizado 1',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 170
  },
  {
    oldKey: 'forno_industrial',
    newKey: 'imobilizado_1',
    label: 'Imobilizado 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 180
  },
  {
    oldKey: 'batedeira_industrial',
    newKey: 'imobilizado_2',
    label: 'Imobilizado 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 190
  },
  {
    oldKey: 'masseira',
    newKey: 'imobilizado_3',
    label: 'Imobilizado 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 200
  },
  {
    oldKey: 'veiculos',
    newKey: 'categoria_imobilizado_2',
    label: 'Categoria de Imobilizado 2',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 210
  },
  {
    oldKey: 'van_de_entregas',
    newKey: 'imobilizado_4',
    label: 'Imobilizado 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 220
  },
  {
    oldKey: 'moto_delivery',
    newKey: 'imobilizado_5',
    label: 'Imobilizado 5',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 230
  },
  {
    oldKey: 'utilitario',
    newKey: 'imobilizado_6',
    label: 'Imobilizado 6',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 240
  },
  {
    oldKey: 'moveis_e_utensilios',
    newKey: 'categoria_imobilizado_3',
    label: 'Categoria de Imobilizado 3',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 250
  },
  {
    oldKey: 'balcoes_de_atendimento',
    newKey: 'imobilizado_7',
    label: 'Imobilizado 7',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 260
  },
  {
    oldKey: 'estantes_e_prateleiras',
    newKey: 'imobilizado_8',
    label: 'Imobilizado 8',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 270
  },
  {
    oldKey: 'freezers_e_refrigeradores',
    newKey: 'imobilizado_9',
    label: 'Imobilizado 9',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 280
  },

  // ==========================================
  // ABA 6: ATIVO_PASSIVO - CAIXA_BANCOS (9 campos)
  // ==========================================
  {
    oldKey: 'caixa_principal',
    newKey: 'caixa_1',
    label: 'Caixa 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 290
  },
  {
    oldKey: 'caixa_loja_1',
    newKey: 'caixa_2',
    label: 'Caixa 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 300
  },
  {
    oldKey: 'caixa_loja_2',
    newKey: 'caixa_3',
    label: 'Caixa 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 310
  },
  {
    oldKey: 'cc_santander',
    newKey: 'banco_1',
    label: 'Banco 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 320
  },
  {
    oldKey: 'cc_itau',
    newKey: 'banco_2',
    label: 'Banco 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 330
  },
  {
    oldKey: 'cc_bradesco',
    newKey: 'banco_3',
    label: 'Banco 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 340
  },
  {
    oldKey: 'aplicacao_santander',
    newKey: 'aplicacao_1',
    label: 'Aplicação Financeira 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 350
  },
  {
    oldKey: 'aplicacao_itau',
    newKey: 'aplicacao_2',
    label: 'Aplicação Financeira 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 360
  },
  {
    oldKey: 'aplicacao_bradesco',
    newKey: 'aplicacao_3',
    label: 'Aplicação Financeira 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 370
  },

  // ==========================================
  // ABA 7: ATIVO_PASSIVO - CONTAS_RECEBER (9 campos)
  // ==========================================
  {
    oldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    newKey: 'grupo_contas_receber_cp',
    label: 'Contas a Receber CP',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 380
  },
  {
    oldKey: 'cr_cp_clientes',
    newKey: 'contas_receber_cp_1',
    label: 'Contas Receber CP 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 390
  },
  {
    oldKey: 'cr_cp_inadimplentes',
    newKey: 'contas_receber_cp_2',
    label: 'Contas Receber CP 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 400
  },
  {
    oldKey: 'cr_cp_venda_de_imobilizado',
    newKey: 'contas_receber_cp_3',
    label: 'Contas Receber CP 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 410
  },
  {
    oldKey: 'cr_cp_emprestimos_concedidos',
    newKey: 'contas_receber_cp_4',
    label: 'Contas Receber CP 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 420
  },
  {
    oldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    newKey: 'grupo_contas_receber_lp',
    label: 'Contas a Receber LP',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 430
  },
  {
    oldKey: 'cr_lp_clientes',
    newKey: 'contas_receber_lp_1',
    label: 'Contas Receber LP 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 440
  },
  {
    oldKey: 'cr_lp_venda_de_imobilizado',
    newKey: 'contas_receber_lp_2',
    label: 'Contas Receber LP 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 450
  },
  {
    oldKey: 'cr_lp_emprestimos_concedidos',
    newKey: 'contas_receber_lp_3',
    label: 'Contas Receber LP 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 460
  },

  // ==========================================
  // ABA 8: ATIVO_PASSIVO - CONTAS_PAGAR (9 campos)
  // ==========================================
  {
    oldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    newKey: 'grupo_contas_pagar_cp',
    label: 'Contas a Pagar CP',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 470
  },
  {
    oldKey: 'cp_cp_fornecedores',
    newKey: 'contas_pagar_cp_1',
    label: 'Contas Pagar CP 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 480
  },
  {
    oldKey: 'cp_cp_atrasadas',
    newKey: 'contas_pagar_cp_2',
    label: 'Contas Pagar CP 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 490
  },
  {
    oldKey: 'cp_cp_emprest_financ',
    newKey: 'contas_pagar_cp_3',
    label: 'Contas Pagar CP 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 500
  },
  {
    oldKey: 'cp_cp_impostos_folha_de_pgt',
    newKey: 'contas_pagar_cp_4',
    label: 'Contas Pagar CP 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 510
  },
  {
    oldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    newKey: 'grupo_contas_pagar_lp',
    label: 'Contas a Pagar LP',
    fieldType: 'CALCULATED',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 520
  },
  {
    oldKey: 'cp_lp_fornecedores',
    newKey: 'contas_pagar_lp_1',
    label: 'Contas Pagar LP 1',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 530
  },
  {
    oldKey: 'cp_lp_emprest_financ',
    newKey: 'contas_pagar_lp_2',
    label: 'Contas Pagar LP 2',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 540
  },
  {
    oldKey: 'cp_lp_impostos',
    newKey: 'contas_pagar_lp_3',
    label: 'Contas Pagar LP 3',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 550
  },

  // ==========================================
  // ABA 9: RECEBIMENTOS (10 campos) - JÁ GENÉRICA
  // ==========================================
  {
    oldKey: 'recebimento_cliente_1',
    newKey: 'recebimento_cliente_1',
    label: 'Recebimento Cliente 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 10
  },
  {
    oldKey: 'recebimento_cliente_2',
    newKey: 'recebimento_cliente_2',
    label: 'Recebimento Cliente 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 20
  },
  {
    oldKey: 'recebimento_cliente_3',
    newKey: 'recebimento_cliente_3',
    label: 'Recebimento Cliente 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 30
  },
  {
    oldKey: 'recebimento_vista_1',
    newKey: 'recebimento_vista_1',
    label: 'Recebimento à Vista 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 40
  },
  {
    oldKey: 'recebimento_emprestimo_1',
    newKey: 'recebimento_emprestimo_1',
    label: 'Recebimento Empréstimo 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 50
  },
  {
    oldKey: 'recebimento_emprestimo_2',
    newKey: 'recebimento_emprestimo_2',
    label: 'Recebimento Empréstimo 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 60
  },
  {
    oldKey: 'recebimento_outro_1',
    newKey: 'recebimento_outro_1',
    label: 'Outro Recebimento 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 70
  },
  {
    oldKey: 'recebimento_outro_2',
    newKey: 'recebimento_outro_2',
    label: 'Outro Recebimento 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 80
  },
  {
    oldKey: 'recebimento_outro_3',
    newKey: 'recebimento_outro_3',
    label: 'Outro Recebimento 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 90
  },
  {
    oldKey: 'total_recebimentos',
    newKey: 'total_recebimentos',
    label: 'Total de Recebimentos',
    fieldType: 'CALCULATED',
    tab: 'RECEBIMENTOS',
    displayOrder: 100
  },

  // ==========================================
  // ABA 10: PAGAMENTOS (16 campos) - JÁ GENÉRICA
  // ==========================================
  {
    oldKey: 'pagamento_fornecedor_1',
    newKey: 'pagamento_fornecedor_1',
    label: 'Pagamento Fornecedor 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 10
  },
  {
    oldKey: 'pagamento_fornecedor_2',
    newKey: 'pagamento_fornecedor_2',
    label: 'Pagamento Fornecedor 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 20
  },
  {
    oldKey: 'pagamento_fornecedor_3',
    newKey: 'pagamento_fornecedor_3',
    label: 'Pagamento Fornecedor 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 30
  },
  {
    oldKey: 'pagamento_salario_1',
    newKey: 'pagamento_salario_1',
    label: 'Pagamento Salário 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 40
  },
  {
    oldKey: 'pagamento_encargo_1',
    newKey: 'pagamento_encargo_1',
    label: 'Pagamento Encargo 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 50
  },
  {
    oldKey: 'pagamento_imposto_1',
    newKey: 'pagamento_imposto_1',
    label: 'Pagamento Imposto 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 60
  },
  {
    oldKey: 'pagamento_imposto_2',
    newKey: 'pagamento_imposto_2',
    label: 'Pagamento Imposto 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 70
  },
  {
    oldKey: 'pagamento_aluguel_1',
    newKey: 'pagamento_aluguel_1',
    label: 'Pagamento Aluguel 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 80
  },
  {
    oldKey: 'pagamento_energia_1',
    newKey: 'pagamento_energia_1',
    label: 'Pagamento Energia 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 90
  },
  {
    oldKey: 'pagamento_agua_1',
    newKey: 'pagamento_agua_1',
    label: 'Pagamento Água 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 100
  },
  {
    oldKey: 'pagamento_emprestimo_1',
    newKey: 'pagamento_emprestimo_1',
    label: 'Pagamento Empréstimo 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 110
  },
  {
    oldKey: 'pagamento_emprestimo_2',
    newKey: 'pagamento_emprestimo_2',
    label: 'Pagamento Empréstimo 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 120
  },
  {
    oldKey: 'pagamento_outro_1',
    newKey: 'pagamento_outro_1',
    label: 'Outro Pagamento 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 130
  },
  {
    oldKey: 'pagamento_outro_2',
    newKey: 'pagamento_outro_2',
    label: 'Outro Pagamento 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 140
  },
  {
    oldKey: 'pagamento_outro_3',
    newKey: 'pagamento_outro_3',
    label: 'Outro Pagamento 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 150
  },
  {
    oldKey: 'total_pagamentos',
    newKey: 'total_pagamentos',
    label: 'Total de Pagamentos',
    fieldType: 'CALCULATED',
    tab: 'PAGAMENTOS',
    displayOrder: 160
  },

  // ==========================================
  // CAMPOS EXTRAS ENCONTRADOS NO SISTEMA
  // ==========================================
  
  // Produtos específicos adicionais
  {
    oldKey: 'brigadeiros_gourmet',
    newKey: 'produto_7',
    label: 'Produto 7',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 150
  },
  {
    oldKey: 'cafe_expresso',
    newKey: 'produto_8',
    label: 'Produto 8',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 160
  },
  {
    oldKey: 'macarons',
    newKey: 'produto_9',
    label: 'Produto 9',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 170
  },
  {
    oldKey: 'pizzas',
    newKey: 'produto_10',
    label: 'Produto 10',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 180
  },
  {
    oldKey: 'quiches_e_empadas',
    newKey: 'produto_11',
    label: 'Produto 11',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 190
  },
  {
    oldKey: 'refrigerantes',
    newKey: 'produto_12',
    label: 'Produto 12',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 200
  },
  {
    oldKey: 'sanduiches',
    newKey: 'produto_13',
    label: 'Produto 13',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 210
  },
  {
    oldKey: 'sucos_naturais',
    newKey: 'produto_14',
    label: 'Produto 14',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 220
  },
  {
    oldKey: 'docinhos_finos',
    newKey: 'produto_15',
    label: 'Produto 15',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 230
  },
  
  // Receitas e deduções financeiras
  {
    oldKey: 'juros_cobrados',
    newKey: 'receita_financeira_1',
    label: 'Receita Financeira 1',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 240
  },
  {
    oldKey: 'multas_cobradas',
    newKey: 'receita_financeira_2',
    label: 'Receita Financeira 2',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 250
  },
  {
    oldKey: 'outras_receitas_nao_operacionais',
    newKey: 'receita_financeira_3',
    label: 'Receita Financeira 3',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 260
  },
  {
    oldKey: 'descontos_concedidos',
    newKey: 'deducao_receita_2',
    label: 'Dedução Receita 2',
    fieldType: 'MONEY',
    tab: 'VENDAS',
    displayOrder: 270
  },
  
  // Despesas financeiras
  {
    oldKey: 'juros_pagos',
    newKey: 'despesa_financeira_1',
    label: 'Despesa Financeira 1',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 110
  },
  {
    oldKey: 'multas_pagas',
    newKey: 'despesa_financeira_2',
    label: 'Despesa Financeira 2',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 120
  },
  {
    oldKey: 'outras_despesas_nao_operacionais',
    newKey: 'despesa_financeira_3',
    label: 'Despesa Financeira 3',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 130
  },
  
  // Variações de despesas
  {
    oldKey: 'energia',
    newKey: 'despesa_11',
    label: 'Despesa 11',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 140
  },
  {
    oldKey: 'salarios',
    newKey: 'despesa_12',
    label: 'Despesa 12',
    fieldType: 'MONEY',
    tab: 'DESPESAS_OPERACIONAIS',
    displayOrder: 150
  },
  
  // Variações de caixa/bancos
  {
    oldKey: '1_caixa_cofre',
    newKey: 'caixa_4',
    label: 'Caixa 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 380
  },
  {
    oldKey: '2_caixa_1',
    newKey: 'caixa_5',
    label: 'Caixa 5',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 390
  },
  {
    oldKey: '3_caixa_2',
    newKey: 'caixa_6',
    label: 'Caixa 6',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 400
  },
  {
    oldKey: 'conta_corrente_banco_1',
    newKey: 'banco_4',
    label: 'Banco 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 410
  },
  {
    oldKey: 'conta_corrente_banco_2',
    newKey: 'banco_5',
    label: 'Banco 5',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 420
  },
  {
    oldKey: 'conta_corrente_banco_3',
    newKey: 'banco_6',
    label: 'Banco 6',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 430
  },
  {
    oldKey: 'baanco_3',
    newKey: 'banco_7',
    label: 'Banco 7',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 440
  },
  
  // Contas a pagar extras
  {
    oldKey: 'cp_lp_impostos_folha_de_pgt',
    newKey: 'contas_pagar_lp_4',
    label: 'Contas Pagar LP 4',
    fieldType: 'MONEY',
    tab: 'ATIVO_PASSIVO',
    displayOrder: 560
  }
];

// Helper para buscar mapeamentos
export function getNewKey(oldKey: string): string | undefined {
  return SEMANTIC_KEYS_MIGRATION.find(m => m.oldKey === oldKey)?.newKey;
}

export function getOldKey(newKey: string): string | undefined {
  return SEMANTIC_KEYS_MIGRATION.find(m => m.newKey === newKey)?.oldKey;
}

// Estatísticas
export const MIGRATION_STATS = {
  totalFields: SEMANTIC_KEYS_MIGRATION.length,
  moneyFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'MONEY').length,
  calculatedFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'CALCULATED').length,
  compositeFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'COMPOSITE').length,
  byTab: {
    VENDAS: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'VENDAS').length,
    CUSTOS_SERVICOS: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'CUSTOS_SERVICOS').length,
    DESPESAS_OPERACIONAIS: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'DESPESAS_OPERACIONAIS').length,
    ATIVO_PASSIVO: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'ATIVO_PASSIVO').length,
    RECEBIMENTOS: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'RECEBIMENTOS').length,
    PAGAMENTOS: SEMANTIC_KEYS_MIGRATION.filter(m => m.tab === 'PAGAMENTOS').length,
  }
};
