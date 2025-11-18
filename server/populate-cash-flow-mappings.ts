import { db } from './db';
import { cashFlowFieldMapping } from '../shared/schema';

/**
 * Popular tabela cash_flow_field_mapping com mapeamentos genéricos
 * baseados nas semantic keys das abas RECEBIMENTOS e PAGAMENTOS
 */

async function populateCashFlowMappings() {
  console.log('🚀 Populando cash_flow_field_mapping...\n');

  const mappings = [
    // ========================================
    // SEÇÃO 1: ATIVIDADES OPERACIONAIS
    // ========================================
    {
      cashFlowLineCode: '1.1',
      cashFlowLineLabel: 'Recebimentos de Clientes',
      semanticKeys: [
        'recebimento_cliente_1',
        'recebimento_cliente_2',
        'recebimento_cliente_3',
        'recebimento_vista_1'
      ],
      aggregationType: 'SUM',
      displayOrder: 10
    },
    {
      cashFlowLineCode: '1.2',
      cashFlowLineLabel: 'Pagamentos a Fornecedores',
      semanticKeys: [
        'pagamento_fornecedor_1',
        'pagamento_fornecedor_2',
        'pagamento_fornecedor_3'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 20
    },
    {
      cashFlowLineCode: '1.3',
      cashFlowLineLabel: 'Pagamentos de Salários e Encargos',
      semanticKeys: [
        'pagamento_salario_1',
        'pagamento_encargo_1'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 30
    },
    {
      cashFlowLineCode: '1.4',
      cashFlowLineLabel: 'Pagamentos de Impostos',
      semanticKeys: [
        'pagamento_imposto_1',
        'pagamento_imposto_2'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 40
    },
    {
      cashFlowLineCode: '1.5',
      cashFlowLineLabel: 'Pagamentos de Despesas Operacionais',
      semanticKeys: [
        'pagamento_aluguel_1',
        'pagamento_energia_1',
        'pagamento_agua_1'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 50
    },
    {
      cashFlowLineCode: '1.6',
      cashFlowLineLabel: 'Outros Recebimentos Operacionais',
      semanticKeys: [
        'recebimento_outro_1'
      ],
      aggregationType: 'SUM',
      displayOrder: 60
    },
    {
      cashFlowLineCode: '1.7',
      cashFlowLineLabel: 'Outros Pagamentos Operacionais',
      semanticKeys: [
        'pagamento_outro_1'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 70
    },

    // ========================================
    // SEÇÃO 2: ATIVIDADES DE FINANCIAMENTO
    // ========================================
    {
      cashFlowLineCode: '2.1',
      cashFlowLineLabel: 'Empréstimos Recebidos',
      semanticKeys: [
        'recebimento_emprestimo_1',
        'recebimento_emprestimo_2'
      ],
      aggregationType: 'SUM',
      displayOrder: 80
    },
    {
      cashFlowLineCode: '2.2',
      cashFlowLineLabel: 'Pagamentos de Empréstimos',
      semanticKeys: [
        'pagamento_emprestimo_1',
        'pagamento_emprestimo_2'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 90
    },

    // ========================================
    // SEÇÃO 3: OUTRAS ENTRADAS E SAÍDAS
    // ========================================
    {
      cashFlowLineCode: '3.1',
      cashFlowLineLabel: 'Outras Entradas',
      semanticKeys: [
        'recebimento_outro_2',
        'recebimento_outro_3'
      ],
      aggregationType: 'SUM',
      displayOrder: 100
    },
    {
      cashFlowLineCode: '3.2',
      cashFlowLineLabel: 'Outras Saídas',
      semanticKeys: [
        'pagamento_outro_2',
        'pagamento_outro_3'
      ],
      aggregationType: 'DEDUCT',
      displayOrder: 110
    }
  ];

  try {
    for (const mapping of mappings) {
      await db.insert(cashFlowFieldMapping).values({
        tenantId: null, // Default mapping para todos os tenants
        cashFlowLineCode: mapping.cashFlowLineCode,
        cashFlowLineLabel: mapping.cashFlowLineLabel,
        semanticKeys: mapping.semanticKeys,
        aggregationType: mapping.aggregationType,
        formula: null,
        isActive: true,
        displayOrder: mapping.displayOrder
      });

      console.log(`✅ ${mapping.cashFlowLineCode} - ${mapping.cashFlowLineLabel}`);
    }

    console.log(`\n✅ ${mappings.length} mapeamentos criados com sucesso!`);
  } catch (error) {
    console.error('❌ Erro ao popular mapeamentos:', error);
    throw error;
  }
}

populateCashFlowMappings()
  .then(() => {
    console.log('\n🎉 Cash Flow mappings populados com sucesso!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  });
