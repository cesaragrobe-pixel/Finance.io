import { db } from './db';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';

const TEMPLATE_ID = '636ed607-0565-4025-97f6-59d67c76c42c';
const BRANCH_ID = 'b70f1afe-a999-4a43-8d06-e3626ec3f598';

// Função para gerar valor aleatório realista em centavos (string)
function generateRealisticValue(label: string, year: number, month: number): string {
  // Fator de crescimento anual (3-8%)
  const yearFactor = 1 + ((year - 2020) * 0.05);
  
  // Sazonalidade (novembro e dezembro = +20%, janeiro/fevereiro = -10%)
  const seasonFactor = (month === 11 || month === 12) ? 1.2 : (month === 1 || month === 2) ? 0.9 : 1.0;
  
  let baseValue = 0;
  
  // CAIXA_BANCOS (5k - 50k)
  if (label.includes('Caixa')) {
    baseValue = 5000 + Math.random() * 45000;
  } else if (label.includes('CC ') || label.includes('Aplicação')) {
    baseValue = 15000 + Math.random() * 85000;
  }
  
  // VENDAS (produtos)
  else if (label === 'Pão Francês') {
    baseValue = 80000 + Math.random() * 40000; // Produto principal
  } else if (label === 'Pão de Forma') {
    baseValue = 45000 + Math.random() * 25000;
  } else if (label === 'Salgados Fritos') {
    baseValue = 35000 + Math.random() * 20000;
  } else if (label === 'Bolo Simples') {
    baseValue = 30000 + Math.random() * 20000;
  } else if (label === 'Bolo Decorado') {
    baseValue = 50000 + Math.random() * 30000;
  } else if (label === 'Tortas') {
    baseValue = 25000 + Math.random() * 15000;
  }
  
  // ESTOQUES (insumos)
  else if (label === 'Farinha de Trigo') {
    baseValue = 8000 + Math.random() * 4000; // Insumo principal
  } else if (label === 'Farinha Integral' || label === 'Fermento Biológico') {
    baseValue = 3000 + Math.random() * 2000;
  } else if (label === 'Leite Integral' || label === 'Ovos') {
    baseValue = 4000 + Math.random() * 2500;
  } else if (label === 'Manteiga') {
    baseValue = 5000 + Math.random() * 3000;
  } else if (label.includes('Açúcar') || label === 'Margarina') {
    baseValue = 3500 + Math.random() * 2000;
  } else if (label === 'Embalagens') {
    baseValue = 2500 + Math.random() * 1500;
  } else if (label === 'Ingredientes Especiais') {
    baseValue = 4000 + Math.random() * 2500;
  } else if (label === 'Material de Limpeza') {
    baseValue = 1500 + Math.random() * 1000;
  }
  
  // IMOBILIZADO
  else if (label === 'Forno Industrial') {
    baseValue = 45000 + Math.random() * 15000;
  } else if (label === 'Batedeira Industrial') {
    baseValue = 12000 + Math.random() * 5000;
  } else if (label === 'Masseira') {
    baseValue = 18000 + Math.random() * 7000;
  } else if (label === 'Van de Entregas') {
    baseValue = 55000 + Math.random() * 20000;
  } else if (label === 'Moto Delivery') {
    baseValue = 8000 + Math.random() * 3000;
  } else if (label === 'Utilitário') {
    baseValue = 40000 + Math.random() * 15000;
  } else if (label === 'Balcões de Atendimento') {
    baseValue = 8000 + Math.random() * 3000;
  } else if (label === 'Estantes e Prateleiras') {
    baseValue = 5000 + Math.random() * 2000;
  } else if (label === 'Freezers e Refrigeradores') {
    baseValue = 15000 + Math.random() * 7000;
  }
  
  // DESPESAS
  else if (label === 'Aluguel') {
    baseValue = 12000 + Math.random() * 3000;
  } else if (label === 'Energia Elétrica') {
    baseValue = 4500 + Math.random() * 2000;
  } else if (label === 'Água e Esgoto') {
    baseValue = 800 + Math.random() * 400;
  } else if (label === 'Telefone e Internet') {
    baseValue = 500 + Math.random() * 200;
  } else if (label === 'Salários e Encargos') {
    baseValue = 35000 + Math.random() * 15000;
  } else if (label === 'Marketing e Publicidade') {
    baseValue = 2500 + Math.random() * 1500;
  } else if (label === 'Manutenção e Reparos') {
    baseValue = 1800 + Math.random() * 1200;
  } else if (label === 'Combustível') {
    baseValue = 3500 + Math.random() * 1500;
  } else if (label === 'Material de Escritório') {
    baseValue = 600 + Math.random() * 400;
  } else if (label === 'Despesas Administrativas') {
    baseValue = 2200 + Math.random() * 1300;
  }
  
  // CUSTOS_VARIAVEIS
  else if (label === 'CMV') {
    baseValue = 85000 + Math.random() * 45000;
  } else if (label === 'Comissões sobre Venda') {
    baseValue = 8000 + Math.random() * 4000;
  } else if (label === 'Simples Nacional') {
    baseValue = 12000 + Math.random() * 6000;
  } else if (label === 'ICMS') {
    baseValue = 15000 + Math.random() * 8000;
  } else if (label === 'PIS') {
    baseValue = 3500 + Math.random() * 2000;
  } else if (label === 'Cofins') {
    baseValue = 6500 + Math.random() * 3500;
  }
  
  // CONTAS_RECEBER
  else if (label.includes('CR Cp') || label.includes('CR Lp')) {
    baseValue = 15000 + Math.random() * 25000;
  }
  
  // CONTAS_PAGAR
  else if (label.includes('CP Cp') || label.includes('CP Lp')) {
    baseValue = 10000 + Math.random() * 20000;
  }
  
  // Aplicar fatores
  const finalValue = Math.round(baseValue * yearFactor * seasonFactor * 100); // Converter para centavos
  
  return finalValue.toString();
}

// Função para calcular soma dos filhos
function calculateParentValue(childrenValues: string[]): string {
  const sum = childrenValues.reduce((acc, val) => acc + BigInt(val || '0'), BigInt(0));
  return sum.toString();
}

async function main() {
  console.log('🔄 Iniciando aplicação do template nos 60 períodos...\n');

  try {
    // 1. Buscar todos os campos do template (com hierarquia)
    console.log('📋 Buscando campos do template...');
    const templateFields = await db.execute(sql`
      SELECT 
        id,
        label,
        semantic_key as "semanticKey",
        field_type as "fieldType",
        tab,
        parent_field_id as "parentFieldId",
        display_order as "displayOrder"
      FROM template_fields
      WHERE template_id = ${TEMPLATE_ID}
      ORDER BY 
        CASE WHEN parent_field_id IS NULL THEN 0 ELSE 1 END,
        display_order
    `);

    const fields = templateFields.rows as any[];
    console.log(`✅ ${fields.length} campos encontrados\n`);

    // 2. Buscar todos os períodos
    console.log('📅 Buscando períodos...');
    const periodsResult = await db.execute(sql`
      SELECT 
        mep.id as period_id,
        mep.year,
        mep.month,
        mf.id as form_id
      FROM manual_entry_periods mep
      LEFT JOIN manual_forms mf ON mf.period_id = mep.id
      WHERE mep.branch_id = ${BRANCH_ID}
      ORDER BY mep.year, mep.month
    `);

    const periods = periodsResult.rows as any[];
    console.log(`✅ ${periods.length} períodos encontrados\n`);

    // 3. Processar cada período
    for (let i = 0; i < periods.length; i++) {
      const period = periods[i];
      const periodLabel = `${period.year}-${String(period.month).padStart(2, '0')}`;
      
      console.log(`\n📝 Processando ${periodLabel} (${i + 1}/${periods.length})...`);

      // 3.1 Deletar campos antigos
      await db.execute(sql`
        DELETE FROM manual_fields
        WHERE form_id = ${period.form_id}
      `);
      console.log(`   ✓ Campos antigos deletados`);

      // 3.2 Criar mapa de IDs (template → novo)
      const fieldIdMap = new Map<string, string>();
      const fieldValuesMap = new Map<string, string>(); // Armazenar valores gerados

      // 3.3 Inserir campos pais primeiro
      for (const field of fields.filter(f => !f.parentFieldId)) {
        const newFieldId = randomUUID();
        fieldIdMap.set(field.id, newFieldId);

        await db.execute(sql`
          INSERT INTO manual_fields (
            id, form_id, tab_name, field_key, semantic_key, label, field_type,
            parent_field_id, display_order, is_user_created, is_active
          ) VALUES (
            ${newFieldId},
            ${period.form_id},
            ${field.tab},
            ${field.id},
            ${field.semanticKey},
            ${field.label},
            ${field.fieldType},
            NULL,
            ${field.displayOrder},
            false,
            true
          )
        `);

        // Gerar valor se for MONEY
        if (field.fieldType === 'MONEY') {
          const value = generateRealisticValue(field.label, period.year, period.month);
          fieldValuesMap.set(newFieldId, value);

          const valueId = randomUUID();
          await db.execute(sql`
            INSERT INTO manual_field_values (
              id, field_id, value, value_type
            ) VALUES (
              ${valueId},
              ${newFieldId},
              ${value},
              'MONEY'
            )
          `);
        }
      }

      // 3.4 Inserir campos filhos
      for (const field of fields.filter(f => f.parentFieldId)) {
        const newFieldId = randomUUID();
        const newParentId = fieldIdMap.get(field.parentFieldId);

        if (!newParentId) {
          throw new Error(`Parent ID não encontrado para campo ${field.label}`);
        }

        fieldIdMap.set(field.id, newFieldId);

        await db.execute(sql`
          INSERT INTO manual_fields (
            id, form_id, tab_name, field_key, semantic_key, label, field_type,
            parent_field_id, display_order, is_user_created, is_active
          ) VALUES (
            ${newFieldId},
            ${period.form_id},
            ${field.tab},
            ${field.id},
            ${field.semanticKey},
            ${field.label},
            ${field.fieldType},
            ${newParentId},
            ${field.displayOrder},
            false,
            true
          )
        `);

        // Gerar valor se for MONEY
        if (field.fieldType === 'MONEY') {
          const value = generateRealisticValue(field.label, period.year, period.month);
          fieldValuesMap.set(newFieldId, value);

          const valueId = randomUUID();
          await db.execute(sql`
            INSERT INTO manual_field_values (
              id, field_id, value, value_type
            ) VALUES (
              ${valueId},
              ${newFieldId},
              ${value},
              'MONEY'
            )
          `);
        }
      }

      // 3.5 Calcular e atualizar valores de campos CALCULATED (pais)
      for (const field of fields.filter(f => f.fieldType === 'CALCULATED')) {
        const parentId = fieldIdMap.get(field.id);
        if (!parentId) continue;

        // Buscar IDs dos filhos
        const childrenIds = fields
          .filter(f => f.parentFieldId === field.id)
          .map(f => fieldIdMap.get(f.id))
          .filter(id => id);

        // Somar valores dos filhos
        const childrenValues = childrenIds
          .map(id => fieldValuesMap.get(id!))
          .filter(val => val) as string[];

        if (childrenValues.length > 0) {
          const calculatedValue = calculateParentValue(childrenValues);
          
          const valueId = randomUUID();
          await db.execute(sql`
            INSERT INTO manual_field_values (
              id, field_id, value, value_type
            ) VALUES (
              ${valueId},
              ${parentId},
              ${calculatedValue},
              'MONEY'
            )
          `);
        }
      }

      console.log(`   ✓ ${fields.length} novos campos inseridos com valores`);
    }

    console.log(`\n\n🎉 Migração concluída com sucesso!`);
    console.log(`   Total de períodos processados: ${periods.length}`);
    console.log(`   Campos por período: ${fields.length}`);
    console.log(`   Total de campos criados: ${periods.length * fields.length}`);

  } catch (error) {
    console.error('❌ Erro durante migração:', error);
    throw error;
  }
}

main();
