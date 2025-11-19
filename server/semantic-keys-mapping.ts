/**
 * SEMANTIC KEYS MAPPING - ESTRUTURA DAS 10 ABAS
 * 
 * Fonte: CSVs originais da pasta estrutura_10_abas/
 * Total: 112 campos (91 MONEY + 19 CALCULATED + 2 COMPOSITE)
 * 
 * Abas:
 * 1. RECEITAS (14 campos)
 * 2. CUSTOS_VARIAVEIS (7 campos)
 * 3. DESPESAS (10 campos)
 * 4. ESTOQUES (16 campos)
 * 5. IMOBILIZADO (12 campos)
 * 6. CAIXA_BANCOS (9 campos)
 * 7. CONTAS_RECEBER (9 campos)
 * 8. CONTAS_PAGAR (9 campos)
 * 9. RECEBIMENTOS (10 campos)
 * 10. PAGAMENTOS (16 campos)
 */

export interface SemanticKeyMapping {
  semanticKey: string;
  label: string;
  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';
  tab: string;
  parentSemanticKey?: string;
  displayOrder: number;
}

export const SEMANTIC_KEYS_MIGRATION: SemanticKeyMapping[] = [
  // ==========================================
  // ABA 1: RECEITAS (14 campos)
  // ==========================================
  {
    semanticKey: 'receitas_de_vendas',
    label: 'Receitas de Vendas',
    fieldType: 'COMPOSITE',
    tab: 'RECEITAS',
    displayOrder: 0
  },
  {
    semanticKey: 'devolucoes_de_vendas',
    label: 'Devoluções de Vendas',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'receitas_de_vendas',
    displayOrder: 0
  },
  {
    semanticKey: 'pao_frances',
    label: 'Pão Francês',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'paes_e_salgados',
    displayOrder: 0
  },
  {
    semanticKey: 'paes_e_salgados',
    label: 'Pães e Salgados',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentSemanticKey: 'devolucoes_de_vendas',
    displayOrder: 7
  },
  {
    semanticKey: 'bolo_simples',
    label: 'Bolo Simples',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'bolos_e_tortas',
    displayOrder: 19
  },
  {
    semanticKey: 'bolos_e_tortas',
    label: 'Bolos e Tortas',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentSemanticKey: 'devolucoes_de_vendas',
    displayOrder: 35
  },
  {
    semanticKey: 'bolo_decorado',
    label: 'Bolo Decorado',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'bolos_e_tortas',
    displayOrder: 36
  },
  {
    semanticKey: 'pao_de_forma',
    label: 'Pão de Forma',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'paes_e_salgados',
    displayOrder: 37
  },
  {
    semanticKey: 'confeitaria_fina',
    label: 'Confeitaria Fina',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentSemanticKey: 'devolucoes_de_vendas',
    displayOrder: 48
  },
  {
    semanticKey: 'salgados_fritos',
    label: 'Salgados Fritos',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'paes_e_salgados',
    displayOrder: 55
  },
  {
    semanticKey: 'tortas',
    label: 'Tortas',
    fieldType: 'MONEY',
    tab: 'RECEITAS',
    parentSemanticKey: 'bolos_e_tortas',
    displayOrder: 59
  },
  {
    semanticKey: 'bebidas',
    label: 'Bebidas',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentSemanticKey: 'devolucoes_de_vendas',
    displayOrder: 65
  },
  {
    semanticKey: 'outros_produtos',
    label: 'Outros Produtos',
    fieldType: 'CALCULATED',
    tab: 'RECEITAS',
    parentSemanticKey: 'devolucoes_de_vendas',
    displayOrder: 77
  },
  {
    semanticKey: 'receitas_nao_operacionais',
    label: 'Receitas Não Operacionais',
    fieldType: 'COMPOSITE',
    tab: 'RECEITAS',
    displayOrder: 1000
  },

  // ==========================================
  // ABA 2: CUSTOS_VARIAVEIS (7 campos)
  // ==========================================
  {
    semanticKey: 'cmv',
    label: 'CMV',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 14
  },
  {
    semanticKey: 'comissoes_sobre_venda',
    label: 'Comissões sobre Venda',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 38
  },
  {
    semanticKey: 'impostos_sobre_venda',
    label: 'Impostos sobre Venda',
    fieldType: 'CALCULATED',
    tab: 'CUSTOS_VARIAVEIS',
    displayOrder: 47
  },
  {
    semanticKey: 'simples_nacional',
    label: 'Simples Nacional',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentSemanticKey: 'impostos_sobre_venda',
    displayOrder: 13
  },
  {
    semanticKey: 'icms',
    label: 'ICMS',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentSemanticKey: 'impostos_sobre_venda',
    displayOrder: 39
  },
  {
    semanticKey: 'pis',
    label: 'PIS',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentSemanticKey: 'impostos_sobre_venda',
    displayOrder: 45
  },
  {
    semanticKey: 'cofins',
    label: 'Cofins',
    fieldType: 'MONEY',
    tab: 'CUSTOS_VARIAVEIS',
    parentSemanticKey: 'impostos_sobre_venda',
    displayOrder: 61
  },

  // ==========================================
  // ABA 3: DESPESAS (10 campos)
  // ==========================================
  {
    semanticKey: 'aluguel',
    label: 'Aluguel',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 8
  },
  {
    semanticKey: 'energia_eletrica',
    label: 'Energia Elétrica',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 34
  },
  {
    semanticKey: 'agua_e_esgoto',
    label: 'Água e Esgoto',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 46
  },
  {
    semanticKey: 'telefone_e_internet',
    label: 'Telefone e Internet',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 60
  },
  {
    semanticKey: 'salarios_e_encargos',
    label: 'Salários e Encargos',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 68
  },
  {
    semanticKey: 'marketing_e_publicidade',
    label: 'Marketing e Publicidade',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 71
  },
  {
    semanticKey: 'manutencao_e_reparos',
    label: 'Manutenção e Reparos',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 72
  },
  {
    semanticKey: 'combustivel',
    label: 'Combustível',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 73
  },
  {
    semanticKey: 'material_de_escritorio',
    label: 'Material de Escritório',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 75
  },
  {
    semanticKey: 'despesas_administrativas',
    label: 'Despesas Administrativas',
    fieldType: 'MONEY',
    tab: 'DESPESAS',
    displayOrder: 76
  },

  // ==========================================
  // ABA 4: ESTOQUES (16 campos)
  // ==========================================
  {
    semanticKey: 'embalagens',
    label: 'Embalagens',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'outros_insumos',
    displayOrder: 1
  },
  {
    semanticKey: 'leite_integral',
    label: 'Leite Integral',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'laticinios_e_ovos',
    displayOrder: 2
  },
  {
    semanticKey: 'farinha_de_trigo',
    label: 'Farinha de Trigo',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'farinhas_e_graos',
    displayOrder: 3
  },
  {
    semanticKey: 'acucar_refinado',
    label: 'Açúcar Refinado',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'acucares_e_gorduras',
    displayOrder: 5
  },
  {
    semanticKey: 'farinhas_e_graos',
    label: 'Farinhas e Grãos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 17
  },
  {
    semanticKey: 'ovos',
    label: 'Ovos',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'laticinios_e_ovos',
    displayOrder: 21
  },
  {
    semanticKey: 'farinha_integral',
    label: 'Farinha Integral',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'farinhas_e_graos',
    displayOrder: 27
  },
  {
    semanticKey: 'acucar_cristal',
    label: 'Açúcar Cristal',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'acucares_e_gorduras',
    displayOrder: 28
  },
  {
    semanticKey: 'ingredientes_especiais',
    label: 'Ingredientes Especiais',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'outros_insumos',
    displayOrder: 29
  },
  {
    semanticKey: 'laticinios_e_ovos',
    label: 'Laticínios e Ovos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 50
  },
  {
    semanticKey: 'manteiga',
    label: 'Manteiga',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'laticinios_e_ovos',
    displayOrder: 51
  },
  {
    semanticKey: 'fermento_biologico',
    label: 'Fermento Biológico',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'farinhas_e_graos',
    displayOrder: 52
  },
  {
    semanticKey: 'margarina',
    label: 'Margarina',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'acucares_e_gorduras',
    displayOrder: 53
  },
  {
    semanticKey: 'material_de_limpeza',
    label: 'Material de Limpeza',
    fieldType: 'MONEY',
    tab: 'ESTOQUES',
    parentSemanticKey: 'outros_insumos',
    displayOrder: 56
  },
  {
    semanticKey: 'acucares_e_gorduras',
    label: 'Açúcares e Gorduras',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 64
  },
  {
    semanticKey: 'outros_insumos',
    label: 'Outros Insumos',
    fieldType: 'CALCULATED',
    tab: 'ESTOQUES',
    displayOrder: 74
  },

  // ==========================================
  // ABA 5: IMOBILIZADO (12 campos)
  // ==========================================
  {
    semanticKey: 'balcoes_de_atendimento',
    label: 'Balcões de Atendimento',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'moveis_e_utensilios',
    displayOrder: 11
  },
  {
    semanticKey: 'van_de_entregas',
    label: 'Van de Entregas',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'veiculos',
    displayOrder: 15
  },
  {
    semanticKey: 'forno_industrial',
    label: 'Forno Industrial',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'equipamentos_de_producao',
    displayOrder: 16
  },
  {
    semanticKey: 'equipamentos_de_producao',
    label: 'Equipamentos de Produção',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 20
  },
  {
    semanticKey: 'veiculos',
    label: 'Veículos',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 30
  },
  {
    semanticKey: 'batedeira_industrial',
    label: 'Batedeira Industrial',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'equipamentos_de_producao',
    displayOrder: 31
  },
  {
    semanticKey: 'moto_delivery',
    label: 'Moto Delivery',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'veiculos',
    displayOrder: 32
  },
  {
    semanticKey: 'estantes_e_prateleiras',
    label: 'Estantes e Prateleiras',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'moveis_e_utensilios',
    displayOrder: 33
  },
  {
    semanticKey: 'masseira',
    label: 'Masseira',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'equipamentos_de_producao',
    displayOrder: 41
  },
  {
    semanticKey: 'utilitario',
    label: 'Utilitário',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'veiculos',
    displayOrder: 42
  },
  {
    semanticKey: 'freezers_e_refrigeradores',
    label: 'Freezers e Refrigeradores',
    fieldType: 'MONEY',
    tab: 'IMOBILIZADO',
    parentSemanticKey: 'moveis_e_utensilios',
    displayOrder: 43
  },
  {
    semanticKey: 'moveis_e_utensilios',
    label: 'Móveis e Utensílios',
    fieldType: 'CALCULATED',
    tab: 'IMOBILIZADO',
    displayOrder: 58
  },

  // ==========================================
  // ABA 6: CAIXA_BANCOS (9 campos)
  // ==========================================
  {
    semanticKey: 'caixa_principal',
    label: 'Caixa Principal',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 6
  },
  {
    semanticKey: 'aplicacao_santander',
    label: 'Aplicação Santander',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 6
  },
  {
    semanticKey: 'aplicacao_itau',
    label: 'Aplicação Itaú',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 7
  },
  {
    semanticKey: 'aplicacao_bradesco',
    label: 'Aplicação Bradesco',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 8
  },
  {
    semanticKey: 'caixa_loja_1',
    label: 'Caixa Loja 1',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 22
  },
  {
    semanticKey: 'caixa_loja_2',
    label: 'Caixa Loja 2',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 49
  },
  {
    semanticKey: 'cc_santander',
    label: 'CC Santander',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 63
  },
  {
    semanticKey: 'cc_itau',
    label: 'CC Itaú',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 69
  },
  {
    semanticKey: 'cc_bradesco',
    label: 'CC Bradesco',
    fieldType: 'MONEY',
    tab: 'CAIXA_BANCOS',
    displayOrder: 70
  },

  // ==========================================
  // ABA 7: CONTAS_RECEBER (9 campos)
  // ==========================================
  {
    semanticKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    label: 'Contas a Receber Curto Prazo (Até 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_RECEBER',
    displayOrder: 4
  },
  {
    semanticKey: 'cr_lp_clientes',
    label: 'CR Lp Clientes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_longo_prazo_de_365_dias',
    displayOrder: 12
  },
  {
    semanticKey: 'cr_cp_inadimplentes',
    label: 'CR Cp Inadimplentes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    displayOrder: 17
  },
  {
    semanticKey: 'cr_cp_clientes',
    label: 'CR Cp Clientes',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    displayOrder: 18
  },
  {
    semanticKey: 'cr_lp_venda_de_imobilizado',
    label: 'CR Lp Venda de Imobilizado',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_longo_prazo_de_365_dias',
    displayOrder: 23
  },
  {
    semanticKey: 'cr_cp_venda_de_imobilizado',
    label: 'CR Cp Venda de Imobilizado',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    displayOrder: 25
  },
  {
    semanticKey: 'cr_lp_emprestimos_concedidos',
    label: 'CR Lp Empréstimos Concedidos',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_longo_prazo_de_365_dias',
    displayOrder: 44
  },
  {
    semanticKey: 'cr_cp_emprestimos_concedidos',
    label: 'CR Cp Empréstimos Concedidos',
    fieldType: 'MONEY',
    tab: 'CONTAS_RECEBER',
    parentSemanticKey: 'contas_a_receber_curto_prazo_ate_365_dias',
    displayOrder: 57
  },
  {
    semanticKey: 'contas_a_receber_longo_prazo_de_365_dias',
    label: 'Contas a Receber Longo Prazo (+de 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_RECEBER',
    displayOrder: 62
  },

  // ==========================================
  // ABA 8: CONTAS_PAGAR (9 campos)
  // ==========================================
  {
    semanticKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    label: 'Contas a Pagar Curto Prazo (Até 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_PAGAR',
    displayOrder: 9
  },
  {
    semanticKey: 'cp_lp_fornecedores',
    label: 'CP Lp Fornecedores',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    displayOrder: 10
  },
  {
    semanticKey: 'cp_lp_emprest_financ',
    label: 'CP Lp Emprést. / Financ.',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    displayOrder: 24
  },
  {
    semanticKey: 'cp_cp_atrasadas',
    label: 'CP Cp Atrasadas',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    displayOrder: 25
  },
  {
    semanticKey: 'cp_cp_fornecedores',
    label: 'CP Cp Fornecedores',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    displayOrder: 26
  },
  {
    semanticKey: 'cp_lp_impostos',
    label: 'CP Lp Impostos',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    displayOrder: 40
  },
  {
    semanticKey: 'cp_cp_emprest_financ',
    label: 'CP Cp Emprést. / Financ.',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    displayOrder: 54
  },
  {
    semanticKey: 'cp_cp_impostos_folha_de_pgt',
    label: 'CP Cp Impostos / Folha de Pgt',
    fieldType: 'MONEY',
    tab: 'CONTAS_PAGAR',
    parentSemanticKey: 'contas_a_pagar_curto_prazo_ate_365_dias',
    displayOrder: 66
  },
  {
    semanticKey: 'contas_a_pagar_longo_prazo_mais_de_365_dias',
    label: 'Contas a Pagar Longo Prazo (Mais de 365 dias)',
    fieldType: 'CALCULATED',
    tab: 'CONTAS_PAGAR',
    displayOrder: 67
  },

  // ==========================================
  // ABA 9: RECEBIMENTOS (10 campos)
  // ==========================================
  {
    semanticKey: 'recebimento_cliente_1',
    label: 'Recebimento de Cliente 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 10
  },
  {
    semanticKey: 'recebimento_cliente_2',
    label: 'Recebimento de Cliente 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 20
  },
  {
    semanticKey: 'recebimento_cliente_3',
    label: 'Recebimento de Cliente 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 30
  },
  {
    semanticKey: 'recebimento_vista_1',
    label: 'Vendas à Vista',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 40
  },
  {
    semanticKey: 'recebimento_emprestimo_1',
    label: 'Empréstimo Recebido 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 50
  },
  {
    semanticKey: 'recebimento_emprestimo_2',
    label: 'Empréstimo Recebido 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 60
  },
  {
    semanticKey: 'recebimento_outro_1',
    label: 'Outra Entrada 1',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 70
  },
  {
    semanticKey: 'recebimento_outro_2',
    label: 'Outra Entrada 2',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 80
  },
  {
    semanticKey: 'recebimento_outro_3',
    label: 'Outra Entrada 3',
    fieldType: 'MONEY',
    tab: 'RECEBIMENTOS',
    displayOrder: 90
  },
  {
    semanticKey: 'total_recebimentos',
    label: 'Total Recebimentos',
    fieldType: 'CALCULATED',
    tab: 'RECEBIMENTOS',
    displayOrder: 1000
  },

  // ==========================================
  // ABA 10: PAGAMENTOS (16 campos)
  // ==========================================
  {
    semanticKey: 'pagamento_fornecedor_1',
    label: 'Pagamento a Fornecedor 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 10
  },
  {
    semanticKey: 'pagamento_fornecedor_2',
    label: 'Pagamento a Fornecedor 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 20
  },
  {
    semanticKey: 'pagamento_fornecedor_3',
    label: 'Pagamento a Fornecedor 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 30
  },
  {
    semanticKey: 'pagamento_salario_1',
    label: 'Pagamento de Salários',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 40
  },
  {
    semanticKey: 'pagamento_encargo_1',
    label: 'Pagamento de Encargos',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 50
  },
  {
    semanticKey: 'pagamento_imposto_1',
    label: 'Pagamento de Imposto 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 60
  },
  {
    semanticKey: 'pagamento_imposto_2',
    label: 'Pagamento de Imposto 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 70
  },
  {
    semanticKey: 'pagamento_aluguel_1',
    label: 'Pagamento Aluguel',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 80
  },
  {
    semanticKey: 'pagamento_energia_1',
    label: 'Pagamento Energia',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 90
  },
  {
    semanticKey: 'pagamento_agua_1',
    label: 'Pagamento Água',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 100
  },
  {
    semanticKey: 'pagamento_emprestimo_1',
    label: 'Pagamento Empréstimo 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 110
  },
  {
    semanticKey: 'pagamento_emprestimo_2',
    label: 'Pagamento Empréstimo 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 120
  },
  {
    semanticKey: 'pagamento_outro_1',
    label: 'Outra Saída 1',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 130
  },
  {
    semanticKey: 'pagamento_outro_2',
    label: 'Outra Saída 2',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 140
  },
  {
    semanticKey: 'pagamento_outro_3',
    label: 'Outra Saída 3',
    fieldType: 'MONEY',
    tab: 'PAGAMENTOS',
    displayOrder: 150
  },
  {
    semanticKey: 'total_pagamentos',
    label: 'Total Pagamentos',
    fieldType: 'CALCULATED',
    tab: 'PAGAMENTOS',
    displayOrder: 1000
  }

];

export const SEMANTIC_KEYS_STATS = {
  total: SEMANTIC_KEYS_MIGRATION.length,
  moneyFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'MONEY').length,
  calculatedFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'CALCULATED').length,
  compositeFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'COMPOSITE').length,
  tabs: 10
};
