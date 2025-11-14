/**
 * SEMANTIC MAPPINGS - Mapeamento Canônico para Relatórios
 * 
 * Este arquivo define semantic_keys canônicos que os relatórios (DRE, Balanço, Fluxo de Caixa)
 * esperam encontrar nos manual_fields. Isso desacopla os relatórios dos labels exatos,
 * permitindo que usuários renomeiem campos sem quebrar os cálculos.
 * 
 * REGRAS:
 * - Semantic_keys NÃO mudam mesmo se usuário renomear labels
 * - Semantic_keys são propagados de template→manual durante clonagem
 * - Se um semantic_key esperado não existe, o relatório exibe 0.00
 * 
 * VERSIONING:
 * - v1: Versão inicial para templates de Padaria
 * - Futuro: adicionar versões para outros setores (SERVICES, INDUSTRY, etc.)
 */

/**
 * DRE - DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO
 * 
 * Mapeamento de semantic_keys para os campos que compõem a DRE
 */
export const DRE_SEMANTIC_KEYS = {
  // === RECEITAS ===
  receitas: {
    // Campos pais (grupos)
    receitasDeVendas: "receitas_de_vendas",              // Grupo principal de receitas de vendas
    receitasNaoOperacionais: "receitas_nao_operacionais", // Receitas não operacionais
    
    // Campos dedutivos
    devolucoesDeVendas: "devolucoes_de_vendas",          // Devoluções e cancelamentos
    descontosCondicionais: "descontos_condicionais",     // Descontos concedidos
  },
  
  // === CUSTOS ===
  custos: {
    cmv: "cmv",                                          // Custo da Mercadoria Vendida
    comissoesSobreVenda: "comissoes_sobre_venda",       // Comissões pagas sobre vendas
  },
  
  // === IMPOSTOS SOBRE VENDAS ===
  impostosSobreVenda: {
    // Grupo pai
    impostosSobreVenda: "impostos_sobre_venda",         // Grupo de impostos
    
    // Impostos individuais
    simplesNacional: "simples_nacional",                 // Simples Nacional
    icms: "icms",                                        // ICMS
    pis: "pis",                                          // PIS
    cofins: "cofins",                                    // COFINS
  },
  
  // === DESPESAS OPERACIONAIS ===
  despesas: {
    // Despesas vêm da tab DESPESAS - não há semantic_key específico
    // Pega todos os campos MONEY da tab DESPESAS
  },
} as const;

/**
 * BALANÇO PATRIMONIAL
 * 
 * Mapeamento de semantic_keys para os campos que compõem o Balanço
 */
export const BALANCE_SHEET_SEMANTIC_KEYS = {
  // === ATIVOS ===
  ativos: {
    // ATIVO CIRCULANTE
    circulante: {
      // CAIXA E BANCOS
      caixaPrincipal: "caixa_principal",                 // Caixa principal
      caixaLoja1: "caixa_loja_1",                       // Caixa loja 1
      caixaLoja2: "caixa_loja_2",                       // Caixa loja 2
      ccBradesco: "cc_bradesco",                        // Conta Corrente Bradesco
      ccItau: "cc_itau",                                // Conta Corrente Itaú
      ccSantander: "cc_santander",                      // Conta Corrente Santander
      aplicacaoBradesco: "aplicacao_bradesco",          // Aplicação Bradesco
      aplicacaoItau: "aplicacao_itau",                  // Aplicação Itaú
      aplicacaoSantander: "aplicacao_santander",        // Aplicação Santander
      
      // CONTAS A RECEBER (CURTO PRAZO)
      contasAReceberCpGrupo: "contas_a_receber_curto_prazo_ate_365_dias", // Grupo Contas a Receber CP
      crCpClientes: "cr_cp_clientes",                   // Clientes CP
      crCpInadimplentes: "cr_cp_inadimplentes",         // Inadimplentes CP
      crCpVendaImobilizado: "cr_cp_venda_de_imobilizado", // Venda de imobilizado CP
      crCpEmprestimos: "cr_cp_emprestimos_concedidos",  // Empréstimos concedidos CP
      
      // ESTOQUES
      // Todos os campos MONEY da tab ESTOQUES
    },
    
    // ATIVO NÃO CIRCULANTE
    naoCirculante: {
      // CONTAS A RECEBER (LONGO PRAZO)
      contasAReceberLpGrupo: "contas_a_receber_longo_prazo_de_365_dias", // Grupo Contas a Receber LP
      crLpClientes: "cr_lp_clientes",                   // Clientes LP
      crLpVendaImobilizado: "cr_lp_venda_de_imobilizado", // Venda de imobilizado LP
      crLpEmprestimos: "cr_lp_emprestimos_concedidos",  // Empréstimos concedidos LP
      
      // IMOBILIZADO
      // Todos os campos MONEY da tab IMOBILIZADO
    },
  },
  
  // === PASSIVOS ===
  passivos: {
    // PASSIVO CIRCULANTE
    circulante: {
      // CONTAS A PAGAR (CURTO PRAZO)
      contasAPagarCpGrupo: "contas_a_pagar_curto_prazo_ate_365_dias", // Grupo Contas a Pagar CP
      cpCpFornecedores: "cp_cp_fornecedores",           // Fornecedores CP
      cpCpAtrasadas: "cp_cp_atrasadas",                 // Contas atrasadas CP
      cpCpImpostosFolha: "cp_cp_impostos_folha_de_pgt", // Impostos e folha CP
      cpCpEmprestimosFin: "cp_cp_emprest_financ",       // Empréstimos e financiamentos CP
    },
    
    // PASSIVO NÃO CIRCULANTE
    naoCirculante: {
      // CONTAS A PAGAR (LONGO PRAZO)
      contasAPagarLpGrupo: "contas_a_pagar_longo_prazo_mais_de_365_dias", // Grupo Contas a Pagar LP
      cpLpFornecedores: "cp_lp_fornecedores",           // Fornecedores LP
      cpLpImpostos: "cp_lp_impostos",                   // Impostos LP
      cpLpEmprestimosFin: "cp_lp_emprest_financ",       // Empréstimos e financiamentos LP
    },
  },
  
  // === PATRIMÔNIO LÍQUIDO ===
  patrimonioLiquido: {
    // Calculado: Total Ativo - Total Passivo
    // Não requer semantic_keys específicos
  },
} as const;

/**
 * FLUXO DE CAIXA - DEMONSTRAÇÃO DE FLUXO DE CAIXA (DFC)
 * 
 * TODO: Implementar quando o módulo de Fluxo de Caixa for desenvolvido
 */
export const CASH_FLOW_SEMANTIC_KEYS = {
  // === ATIVIDADES OPERACIONAIS ===
  operacionais: {
    // TBD
  },
  
  // === ATIVIDADES DE INVESTIMENTO ===
  investimento: {
    // TBD
  },
  
  // === ATIVIDADES DE FINANCIAMENTO ===
  financiamento: {
    // TBD
  },
} as const;

/**
 * Helper: Verifica se um semantic_key pertence a algum mapeamento DRE
 */
export function isDRESemanticKey(semanticKey: string): boolean {
  const allKeys: string[] = [
    ...Object.values(DRE_SEMANTIC_KEYS.receitas),
    ...Object.values(DRE_SEMANTIC_KEYS.custos),
    ...Object.values(DRE_SEMANTIC_KEYS.impostosSobreVenda),
  ];
  return allKeys.includes(semanticKey);
}

/**
 * Helper: Verifica se um semantic_key pertence a algum mapeamento Balance Sheet
 */
export function isBalanceSheetSemanticKey(semanticKey: string): boolean {
  const allKeys: string[] = [
    ...Object.values(BALANCE_SHEET_SEMANTIC_KEYS.ativos.circulante),
    ...Object.values(BALANCE_SHEET_SEMANTIC_KEYS.ativos.naoCirculante),
    ...Object.values(BALANCE_SHEET_SEMANTIC_KEYS.passivos.circulante),
    ...Object.values(BALANCE_SHEET_SEMANTIC_KEYS.passivos.naoCirculante),
  ];
  return allKeys.includes(semanticKey);
}
