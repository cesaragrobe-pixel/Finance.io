import { db } from './db';
import { templateFields } from '../shared/schema';
import { sql } from 'drizzle-orm';

/**
 * Script para adicionar campos das novas abas RECEBIMENTOS e PAGAMENTOS
 * aos templates existentes para suportar Fluxo de Caixa
 */

const TEMPLATE_IDS = [
  '636ed607-0565-4025-97f6-59d67c76c42c', // Template Indústria Alimentícia
  'ea3ce190-f324-4057-9e19-6a59a3497e18'  // Template Indústria
];

async function addRecebimentosPagamentosFields() {
  console.log('🚀 Adicionando campos de RECEBIMENTOS e PAGAMENTOS aos templates...\n');

  for (const templateId of TEMPLATE_IDS) {
    console.log(`📋 Processando template: ${templateId}\n`);

    // ========================================
    // ABA: RECEBIMENTOS
    // ========================================
    console.log('💰 Criando campos para aba RECEBIMENTOS...');

    const recebimentosFields = [
      // Recebimentos de Clientes
      {
        label: 'Recebimento de Cliente 1',
        semanticKey: 'recebimento_cliente_1',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 10
      },
      {
        label: 'Recebimento de Cliente 2',
        semanticKey: 'recebimento_cliente_2',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 20
      },
      {
        label: 'Recebimento de Cliente 3',
        semanticKey: 'recebimento_cliente_3',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 30
      },
      
      // Recebimentos à Vista
      {
        label: 'Vendas à Vista',
        semanticKey: 'recebimento_vista_1',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 40
      },
      
      // Empréstimos Recebidos
      {
        label: 'Empréstimo Recebido 1',
        semanticKey: 'recebimento_emprestimo_1',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 50
      },
      {
        label: 'Empréstimo Recebido 2',
        semanticKey: 'recebimento_emprestimo_2',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 60
      },
      
      // Outras Entradas
      {
        label: 'Outra Entrada 1',
        semanticKey: 'recebimento_outro_1',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 70
      },
      {
        label: 'Outra Entrada 2',
        semanticKey: 'recebimento_outro_2',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 80
      },
      {
        label: 'Outra Entrada 3',
        semanticKey: 'recebimento_outro_3',
        fieldType: 'MONEY',
        tab: 'RECEBIMENTOS',
        displayOrder: 90
      },
      
      // Total
      {
        label: 'Total Recebimentos',
        semanticKey: 'total_recebimentos',
        fieldType: 'CALCULATED',
        tab: 'RECEBIMENTOS',
        displayOrder: 1000
      }
    ];

    // ========================================
    // ABA: PAGAMENTOS
    // ========================================
    console.log('💸 Criando campos para aba PAGAMENTOS...');

    const pagamentosFields = [
      // Pagamentos a Fornecedores
      {
        label: 'Pagamento a Fornecedor 1',
        semanticKey: 'pagamento_fornecedor_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 10
      },
      {
        label: 'Pagamento a Fornecedor 2',
        semanticKey: 'pagamento_fornecedor_2',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 20
      },
      {
        label: 'Pagamento a Fornecedor 3',
        semanticKey: 'pagamento_fornecedor_3',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 30
      },
      
      // Pagamentos de Salários
      {
        label: 'Pagamento de Salários',
        semanticKey: 'pagamento_salario_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 40
      },
      {
        label: 'Pagamento de Encargos',
        semanticKey: 'pagamento_encargo_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 50
      },
      
      // Pagamentos de Impostos
      {
        label: 'Pagamento de Imposto 1',
        semanticKey: 'pagamento_imposto_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 60
      },
      {
        label: 'Pagamento de Imposto 2',
        semanticKey: 'pagamento_imposto_2',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 70
      },
      
      // Pagamentos de Despesas Operacionais
      {
        label: 'Pagamento Aluguel',
        semanticKey: 'pagamento_aluguel_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 80
      },
      {
        label: 'Pagamento Energia',
        semanticKey: 'pagamento_energia_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 90
      },
      {
        label: 'Pagamento Água',
        semanticKey: 'pagamento_agua_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 100
      },
      
      // Pagamentos de Empréstimos
      {
        label: 'Pagamento Empréstimo 1',
        semanticKey: 'pagamento_emprestimo_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 110
      },
      {
        label: 'Pagamento Empréstimo 2',
        semanticKey: 'pagamento_emprestimo_2',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 120
      },
      
      // Outras Saídas
      {
        label: 'Outra Saída 1',
        semanticKey: 'pagamento_outro_1',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 130
      },
      {
        label: 'Outra Saída 2',
        semanticKey: 'pagamento_outro_2',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 140
      },
      {
        label: 'Outra Saída 3',
        semanticKey: 'pagamento_outro_3',
        fieldType: 'MONEY',
        tab: 'PAGAMENTOS',
        displayOrder: 150
      },
      
      // Total
      {
        label: 'Total Pagamentos',
        semanticKey: 'total_pagamentos',
        fieldType: 'CALCULATED',
        tab: 'PAGAMENTOS',
        displayOrder: 1000
      }
    ];

    // Inserir campos de RECEBIMENTOS
    for (const field of recebimentosFields) {
      await db.insert(templateFields).values({
        templateId,
        label: field.label,
        semanticKey: field.semanticKey,
        fieldType: field.fieldType,
        tab: field.tab,
        displayOrder: field.displayOrder,
        isDeductive: false
      });
    }

    console.log(`✅ ${recebimentosFields.length} campos de RECEBIMENTOS adicionados`);

    // Inserir campos de PAGAMENTOS
    for (const field of pagamentosFields) {
      await db.insert(templateFields).values({
        templateId,
        label: field.label,
        semanticKey: field.semanticKey,
        fieldType: field.fieldType,
        tab: field.tab,
        displayOrder: field.displayOrder,
        isDeductive: false
      });
    }

    console.log(`✅ ${pagamentosFields.length} campos de PAGAMENTOS adicionados`);

    // Atualizar contagem de campos do template
    const totalNewFields = recebimentosFields.length + pagamentosFields.length;
    await db.execute(sql`
      UPDATE templates 
      SET fields_count = fields_count + ${totalNewFields}
      WHERE id = ${templateId}
    `);

    console.log(`✅ Template ${templateId} atualizado (+${totalNewFields} campos)\n`);
  }

  console.log('🎉 Processo concluído! Novas abas RECEBIMENTOS e PAGAMENTOS adicionadas.\n');
}

addRecebimentosPagamentosFields()
  .then(() => {
    console.log('✅ Script executado com sucesso!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erro ao executar script:', error);
    process.exit(1);
  });
