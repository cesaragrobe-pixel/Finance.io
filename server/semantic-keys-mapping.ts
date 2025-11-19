/**
 * SEMANTIC KEYS MAPPING - AUTORITATIVO
 * 
 * Fonte: CSVs (estrutura) + Backup (semantic keys genéricas)
 * Total: 112 campos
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
  // CAIXA_BANCOS (9 campos)
  {
    oldKey: 'caixa_principal',
    newKey: 'caixa_1',
    label: 'Caixa Principal',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 59
  },
  {
    oldKey: 'aplicacao_santander',
    newKey: 'aplicacao_1',
    label: 'Aplicação Santander',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 60
  },
  {
    oldKey: 'aplicacao_itau',
    newKey: 'aplicacao_2',
    label: 'Aplicação Itaú',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 61
  },
  {
    oldKey: 'aplicacao_bradesco',
    newKey: 'aplicacao_3',
    label: 'Aplicação Bradesco',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 62
  },
  {
    oldKey: 'caixa_loja_1',
    newKey: 'caixa_2',
    label: 'Caixa Loja 1',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 63
  },
  {
    oldKey: 'caixa_loja_2',
    newKey: 'caixa_3',
    label: 'Caixa Loja 2',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 64
  },
  {
    oldKey: 'cc_santander',
    newKey: 'banco_1',
    label: 'CC Santander',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 65
  },
  {
    oldKey: 'cc_itau',
    newKey: 'banco_2',
    label: 'CC Itaú',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 66
  },
  {
    oldKey: 'cc_bradesco',
    newKey: 'banco_3',
    label: 'CC Bradesco',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 67
  },
  // CONTAS_PAGAR (9 campos)
  {
    oldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    newKey: 'grupo_contas_pagar_cp',
    label: 'Contas a Pagar Curto Prazo (Até 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_PAGAR',
    displayOrder: 77
  },
  {
    oldKey: 'cp_lp_fornecedores',
    newKey: 'contas_pagar_lp_1',
    label: 'CP Lp Fornecedores',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 78
  },
  {
    oldKey: 'cp_lp_emprest_financ',
    newKey: 'contas_pagar_lp_2',
    label: 'CP Lp Emprést. / Financ.',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 79
  },
  {
    oldKey: 'cp_cp_atrasadas',
    newKey: 'contas_pagar_cp_2',
    label: 'CP Cp Atrasadas',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 80
  },
  {
    oldKey: 'cp_cp_fornecedores',
    newKey: 'contas_pagar_cp_1',
    label: 'CP Cp Fornecedores',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 81
  },
  {
    oldKey: 'cp_lp_impostos',
    newKey: 'contas_pagar_lp_3',
    label: 'CP Lp Impostos',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    parentNewKey: 'grupo_contas_pagar_lp',
    displayOrder: 82
  },
  {
    oldKey: 'cp_cp_emprest_financ',
    newKey: 'contas_pagar_cp_3',
    label: 'CP Cp Emprést. / Financ.',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 83
  },
  {
    oldKey: 'cp_cp_impostos_folha_de_pgt',
    newKey: 'contas_pagar_cp_4',
    label: 'CP Cp Impostos / Folha de Pgt',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentOldKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_pagar_cp',
    displayOrder: 84
  },
  {
    oldKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    newKey: 'grupo_contas_pagar_lp',
    label: 'Contas a Pagar Longo Prazo (Mais de 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_PAGAR',
    displayOrder: 85
  },
  // CONTAS_RECEBER (9 campos)
  {
    oldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    newKey: 'grupo_contas_receber_cp',
    label: 'Contas a Receber Curto Prazo (Até 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_RECEBER',
    displayOrder: 68
  },
  {
    oldKey: 'cr_lp_clientes',
    newKey: 'contas_receber_lp_1',
    label: 'CR Lp Clientes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 69
  },
  {
    oldKey: 'cr_cp_inadimplentes',
    newKey: 'contas_receber_cp_2',
    label: 'CR Cp Inadimplentes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 70
  },
  {
    oldKey: 'cr_cp_clientes',
    newKey: 'contas_receber_cp_1',
    label: 'CR Cp Clientes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 71
  },
  {
    oldKey: 'cr_lp_venda_de_imobilizado',
    newKey: 'contas_receber_lp_2',
    label: 'CR Lp Venda de Imobilizado',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 72
  },
  {
    oldKey: 'cr_cp_venda_de_imobilizado',
    newKey: 'contas_receber_cp_3',
    label: 'CR Cp Venda de Imobilizado',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 73
  },
  {
    oldKey: 'cr_lp_emprestimos_concedidos',
    newKey: 'contas_receber_lp_3',
    label: 'CR Lp Empréstimos Concedidos',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    parentNewKey: 'grupo_contas_receber_lp',
    displayOrder: 74
  },
  {
    oldKey: 'cr_cp_emprestimos_concedidos',
    newKey: 'contas_receber_cp_4',
    label: 'CR Cp Empréstimos Concedidos',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentOldKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    parentNewKey: 'grupo_contas_receber_cp',
    displayOrder: 75
  },
  {
    oldKey: 'contas_a_receber_longo_prazo_de_365_dias',
    newKey: 'grupo_contas_receber_lp',
    label: 'Contas a Receber Longo Prazo (+de 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_RECEBER',
    displayOrder: 76
  },
  // CUSTOS_VARIAVEIS (7 campos)
  {
    oldKey: 'cmv',
    newKey: 'custo_1',
    label: 'CMV',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 14
  },
  {
    oldKey: 'comissoes_sobre_venda',
    newKey: 'custo_2',
    label: 'Comissões sobre Venda',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 15
  },
  {
    oldKey: 'impostos_sobre_venda',
    newKey: 'grupo_impostos_1',
    label: 'Impostos sobre Venda',
    fieldType: 'CALCULATED',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 16
  },
  {
    oldKey: 'simples_nacional',
    newKey: 'imposto_1',
    label: 'Simples Nacional',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 17
  },
  {
    oldKey: 'icms',
    newKey: 'imposto_2',
    label: 'ICMS',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 18
  },
  {
    oldKey: 'pis',
    newKey: 'imposto_3',
    label: 'PIS',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 19
  },
  {
    oldKey: 'cofins',
    newKey: 'imposto_4',
    label: 'Cofins',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentOldKey: 'impostos_sobre_venda',
    parentNewKey: 'grupo_impostos_1',
    displayOrder: 20
  },
  // DESPESAS (10 campos)
  {
    oldKey: 'aluguel',
    newKey: 'despesa_1',
    label: 'Aluguel',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 21
  },
  {
    oldKey: 'energia_eletrica',
    newKey: 'despesa_2',
    label: 'Energia Elétrica',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 22
  },
  {
    oldKey: 'agua_e_esgoto',
    newKey: 'despesa_3',
    label: 'Água e Esgoto',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 23
  },
  {
    oldKey: 'telefone_e_internet',
    newKey: 'despesa_4',
    label: 'Telefone e Internet',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 24
  },
  {
    oldKey: 'salarios_e_encargos',
    newKey: 'despesa_5',
    label: 'Salários e Encargos',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 25
  },
  {
    oldKey: 'marketing_e_publicidade',
    newKey: 'despesa_6',
    label: 'Marketing e Publicidade',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 26
  },
  {
    oldKey: 'manutencao_e_reparos',
    newKey: 'despesa_7',
    label: 'Manutenção e Reparos',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 27
  },
  {
    oldKey: 'combustivel',
    newKey: 'despesa_8',
    label: 'Combustível',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 28
  },
  {
    oldKey: 'material_de_escritorio',
    newKey: 'despesa_9',
    label: 'Material de Escritório',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 29
  },
  {
    oldKey: 'despesas_administrativas',
    newKey: 'despesa_10',
    label: 'Despesas Administrativas',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 30
  },
  // ESTOQUES (16 campos)
  {
    oldKey: 'embalagens',
    newKey: 'estoque_10',
    label: 'Embalagens',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 31
  },
  {
    oldKey: 'leite_integral',
    newKey: 'estoque_4',
    label: 'Leite Integral',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 32
  },
  {
    oldKey: 'farinha_de_trigo',
    newKey: 'estoque_1',
    label: 'Farinha de Trigo',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 33
  },
  {
    oldKey: 'acucar_refinado',
    newKey: 'estoque_7',
    label: 'Açúcar Refinado',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 34
  },
  {
    oldKey: 'farinhas_e_graos',
    newKey: 'categoria_estoque_1',
    label: 'Farinhas e Grãos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 35
  },
  {
    oldKey: 'ovos',
    newKey: 'estoque_5',
    label: 'Ovos',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 36
  },
  {
    oldKey: 'farinha_integral',
    newKey: 'estoque_2',
    label: 'Farinha Integral',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 37
  },
  {
    oldKey: 'acucar_cristal',
    newKey: 'estoque_8',
    label: 'Açúcar Cristal',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 38
  },
  {
    oldKey: 'ingredientes_especiais',
    newKey: 'estoque_11',
    label: 'Ingredientes Especiais',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 39
  },
  {
    oldKey: 'laticinios_e_ovos',
    newKey: 'categoria_estoque_2',
    label: 'Laticínios e Ovos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 40
  },
  {
    oldKey: 'manteiga',
    newKey: 'estoque_6',
    label: 'Manteiga',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'laticinios_e_ovos',
    parentNewKey: 'categoria_estoque_2',
    displayOrder: 41
  },
  {
    oldKey: 'fermento_biologico',
    newKey: 'estoque_3',
    label: 'Fermento Biológico',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'farinhas_e_graos',
    parentNewKey: 'categoria_estoque_1',
    displayOrder: 42
  },
  {
    oldKey: 'margarina',
    newKey: 'estoque_9',
    label: 'Margarina',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'acucares_e_gorduras',
    parentNewKey: 'categoria_estoque_3',
    displayOrder: 43
  },
  {
    oldKey: 'material_de_limpeza',
    newKey: 'estoque_12',
    label: 'Material de Limpeza',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentOldKey: 'outros_insumos',
    parentNewKey: 'categoria_estoque_4',
    displayOrder: 44
  },
  {
    oldKey: 'acucares_e_gorduras',
    newKey: 'categoria_estoque_3',
    label: 'Açúcares e Gorduras',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 45
  },
  {
    oldKey: 'outros_insumos',
    newKey: 'categoria_estoque_4',
    label: 'Outros Insumos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 46
  },
  // IMOBILIZADO (12 campos)
  {
    oldKey: 'balcoes_de_atendimento',
    newKey: 'imobilizado_7',
    label: 'Balcões de Atendimento',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 47
  },
  {
    oldKey: 'van_de_entregas',
    newKey: 'imobilizado_4',
    label: 'Van de Entregas',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 48
  },
  {
    oldKey: 'forno_industrial',
    newKey: 'imobilizado_1',
    label: 'Forno Industrial',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 49
  },
  {
    oldKey: 'equipamentos_de_producao',
    newKey: 'categoria_imobilizado_1',
    label: 'Equipamentos de Produção',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 50
  },
  {
    oldKey: 'veiculos',
    newKey: 'categoria_imobilizado_2',
    label: 'Veículos',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 51
  },
  {
    oldKey: 'batedeira_industrial',
    newKey: 'imobilizado_2',
    label: 'Batedeira Industrial',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 52
  },
  {
    oldKey: 'moto_delivery',
    newKey: 'imobilizado_5',
    label: 'Moto Delivery',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 53
  },
  {
    oldKey: 'estantes_e_prateleiras',
    newKey: 'imobilizado_8',
    label: 'Estantes e Prateleiras',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 54
  },
  {
    oldKey: 'masseira',
    newKey: 'imobilizado_3',
    label: 'Masseira',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'equipamentos_de_producao',
    parentNewKey: 'categoria_imobilizado_1',
    displayOrder: 55
  },
  {
    oldKey: 'utilitario',
    newKey: 'imobilizado_6',
    label: 'Utilitário',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'veiculos',
    parentNewKey: 'categoria_imobilizado_2',
    displayOrder: 56
  },
  {
    oldKey: 'freezers_e_refrigeradores',
    newKey: 'imobilizado_9',
    label: 'Freezers e Refrigeradores',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentOldKey: 'moveis_e_utensilios',
    parentNewKey: 'categoria_imobilizado_3',
    displayOrder: 57
  },
  {
    oldKey: 'moveis_e_utensilios',
    newKey: 'categoria_imobilizado_3',
    label: 'Móveis e Utensílios',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 58
  },
  // PAGAMENTOS (16 campos)
  {
    oldKey: 'pagamento_fornecedor_1',
    newKey: 'pagamento_fornecedor_1',
    label: 'Pagamento a Fornecedor 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 96
  },
  {
    oldKey: 'pagamento_fornecedor_2',
    newKey: 'pagamento_fornecedor_2',
    label: 'Pagamento a Fornecedor 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 97
  },
  {
    oldKey: 'pagamento_fornecedor_3',
    newKey: 'pagamento_fornecedor_3',
    label: 'Pagamento a Fornecedor 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 98
  },
  {
    oldKey: 'pagamento_salario_1',
    newKey: 'pagamento_salario_1',
    label: 'Pagamento de Salários',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 99
  },
  {
    oldKey: 'pagamento_encargo_1',
    newKey: 'pagamento_encargo_1',
    label: 'Pagamento de Encargos',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 100
  },
  {
    oldKey: 'pagamento_imposto_1',
    newKey: 'pagamento_imposto_1',
    label: 'Pagamento de Imposto 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 101
  },
  {
    oldKey: 'pagamento_imposto_2',
    newKey: 'pagamento_imposto_2',
    label: 'Pagamento de Imposto 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 102
  },
  {
    oldKey: 'pagamento_aluguel_1',
    newKey: 'pagamento_aluguel_1',
    label: 'Pagamento Aluguel',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 103
  },
  {
    oldKey: 'pagamento_energia_1',
    newKey: 'pagamento_energia_1',
    label: 'Pagamento Energia',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 104
  },
  {
    oldKey: 'pagamento_agua_1',
    newKey: 'pagamento_agua_1',
    label: 'Pagamento Água',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 105
  },
  {
    oldKey: 'pagamento_emprestimo_1',
    newKey: 'pagamento_emprestimo_1',
    label: 'Pagamento Empréstimo 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 106
  },
  {
    oldKey: 'pagamento_emprestimo_2',
    newKey: 'pagamento_emprestimo_2',
    label: 'Pagamento Empréstimo 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 107
  },
  {
    oldKey: 'pagamento_outro_1',
    newKey: 'pagamento_outro_1',
    label: 'Outra Saída 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 108
  },
  {
    oldKey: 'pagamento_outro_2',
    newKey: 'pagamento_outro_2',
    label: 'Outra Saída 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 109
  },
  {
    oldKey: 'pagamento_outro_3',
    newKey: 'pagamento_outro_3',
    label: 'Outra Saída 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 110
  },
  {
    oldKey: 'total_pagamentos',
    newKey: 'total_pagamentos',
    label: 'Total Pagamentos',
    fieldType: 'CALCULATED',
    tab: 'PAGAMENTOS',
    displayOrder: 111
  },
  // RECEBIMENTOS (10 campos)
  {
    oldKey: 'recebimento_cliente_1',
    newKey: 'recebimento_cliente_1',
    label: 'Recebimento de Cliente 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 86
  },
  {
    oldKey: 'recebimento_cliente_2',
    newKey: 'recebimento_cliente_2',
    label: 'Recebimento de Cliente 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 87
  },
  {
    oldKey: 'recebimento_cliente_3',
    newKey: 'recebimento_cliente_3',
    label: 'Recebimento de Cliente 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 88
  },
  {
    oldKey: 'recebimento_vista_1',
    newKey: 'recebimento_vista_1',
    label: 'Vendas à Vista',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 89
  },
  {
    oldKey: 'recebimento_emprestimo_1',
    newKey: 'recebimento_emprestimo_1',
    label: 'Empréstimo Recebido 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 90
  },
  {
    oldKey: 'recebimento_emprestimo_2',
    newKey: 'recebimento_emprestimo_2',
    label: 'Empréstimo Recebido 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 91
  },
  {
    oldKey: 'recebimento_outro_1',
    newKey: 'recebimento_outro_1',
    label: 'Outra Entrada 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 92
  },
  {
    oldKey: 'recebimento_outro_2',
    newKey: 'recebimento_outro_2',
    label: 'Outra Entrada 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 93
  },
  {
    oldKey: 'recebimento_outro_3',
    newKey: 'recebimento_outro_3',
    label: 'Outra Entrada 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 94
  },
  {
    oldKey: 'total_recebimentos',
    newKey: 'total_recebimentos',
    label: 'Total Recebimentos',
    fieldType: 'CALCULATED',
    tab: 'RECEBIMENTOS',
    displayOrder: 95
  },
  // RECEITAS (14 campos)
  {
    oldKey: 'receitas_de_vendas',
    newKey: 'grupo_receitas_1',
    label: 'Receitas de Vendas',
    fieldType: 'COMPOSITE',
    tab: 'RECEITAS',
    displayOrder: 0
  },
  {
    oldKey: 'devolucoes_de_vendas',
    newKey: 'deducao_receita_1',
    label: 'Devoluções de Vendas',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'receitas_de_vendas',
    parentNewKey: 'grupo_receitas_1',
    displayOrder: 1
  },
  {
    oldKey: 'pao_frances',
    newKey: 'produto_1',
    label: 'Pão Francês',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 2
  },
  {
    oldKey: 'paes_e_salgados',
    newKey: 'categoria_produto_1',
    label: 'Pães e Salgados',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentOldKey: 'devolucoes_de_vendas',
    parentNewKey: 'deducao_receita_1',
    displayOrder: 3
  },
  {
    oldKey: 'bolo_simples',
    newKey: 'produto_4',
    label: 'Bolo Simples',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 4
  },
  {
    oldKey: 'bolos_e_tortas',
    newKey: 'categoria_produto_2',
    label: 'Bolos e Tortas',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentOldKey: 'devolucoes_de_vendas',
    parentNewKey: 'deducao_receita_1',
    displayOrder: 5
  },
  {
    oldKey: 'bolo_decorado',
    newKey: 'produto_5',
    label: 'Bolo Decorado',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 6
  },
  {
    oldKey: 'pao_de_forma',
    newKey: 'produto_2',
    label: 'Pão de Forma',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 7
  },
  {
    oldKey: 'confeitaria_fina',
    newKey: 'categoria_produto_3',
    label: 'Confeitaria Fina',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentOldKey: 'devolucoes_de_vendas',
    parentNewKey: 'deducao_receita_1',
    displayOrder: 8
  },
  {
    oldKey: 'salgados_fritos',
    newKey: 'produto_3',
    label: 'Salgados Fritos',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'paes_e_salgados',
    parentNewKey: 'categoria_produto_1',
    displayOrder: 9
  },
  {
    oldKey: 'tortas',
    newKey: 'produto_6',
    label: 'Tortas',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentOldKey: 'bolos_e_tortas',
    parentNewKey: 'categoria_produto_2',
    displayOrder: 10
  },
  {
    oldKey: 'bebidas',
    newKey: 'categoria_produto_4',
    label: 'Bebidas',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentOldKey: 'devolucoes_de_vendas',
    parentNewKey: 'deducao_receita_1',
    displayOrder: 11
  },
  {
    oldKey: 'outros_produtos',
    newKey: 'categoria_produto_5',
    label: 'Outros Produtos',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentOldKey: 'devolucoes_de_vendas',
    parentNewKey: 'deducao_receita_1',
    displayOrder: 12
  },
  {
    oldKey: 'receitas_nao_operacionais',
    newKey: 'grupo_receitas_2',
    label: 'Receitas Não Operacionais',
    fieldType: 'COMPOSITE',
    tab: 'RECEITAS',
    displayOrder: 13
  },
];