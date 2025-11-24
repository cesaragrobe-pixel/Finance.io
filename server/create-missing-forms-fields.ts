import { db } from './db';
import { sql } from 'drizzle-orm';

// Template de campos por aba (baseado no Excel)
const FIELD_TEMPLATES: Record<string, Array<{ semantic_key: string; label: string; field_type: string }>> = {
  'RECEITAS': [
    { semantic_key: 'deducao_receita_1', label: 'Devoluções de Vendas', field_type: 'MONEY' },
    { semantic_key: 'produto_1', label: 'Pão Francês', field_type: 'MONEY' },
    { semantic_key: 'produto_4', label: 'Bolo Simples', field_type: 'MONEY' },
    { semantic_key: 'produto_5', label: 'Bolo Decorado', field_type: 'MONEY' },
    { semantic_key: 'produto_2', label: 'Pão de Forma', field_type: 'MONEY' },
    { semantic_key: 'produto_3', label: 'Salgados Fritos', field_type: 'MONEY' },
    { semantic_key: 'produto_6', label: 'Tortas', field_type: 'MONEY' },
  ],
  'CUSTOS_VARIAVEIS': [
    { semantic_key: 'custo_1', label: 'CMV', field_type: 'MONEY' },
    { semantic_key: 'custo_2', label: 'Comissões', field_type: 'MONEY' },
    { semantic_key: 'imposto_1', label: 'ICMS', field_type: 'MONEY' },
    { semantic_key: 'imposto_2', label: 'PIS', field_type: 'MONEY' },
    { semantic_key: 'imposto_3', label: 'COFINS', field_type: 'MONEY' },
    { semantic_key: 'imposto_4', label: 'ISS', field_type: 'MONEY' },
  ],
  'DESPESAS': [
    { semantic_key: 'despesa_1', label: 'Aluguel', field_type: 'MONEY' },
    { semantic_key: 'despesa_2', label: 'Energia Elétrica', field_type: 'MONEY' },
    { semantic_key: 'despesa_3', label: 'Água', field_type: 'MONEY' },
    { semantic_key: 'despesa_4', label: 'Telefone/Internet', field_type: 'MONEY' },
    { semantic_key: 'despesa_5', label: 'Material de Limpeza', field_type: 'MONEY' },
    { semantic_key: 'despesa_6', label: 'Manutenção Equipamentos', field_type: 'MONEY' },
    { semantic_key: 'despesa_7', label: 'Salários', field_type: 'MONEY' },
    { semantic_key: 'despesa_8', label: 'Encargos Sociais', field_type: 'MONEY' },
    { semantic_key: 'despesa_9', label: 'Marketing/Publicidade', field_type: 'MONEY' },
    { semantic_key: 'despesa_10', label: 'Contabilidade', field_type: 'MONEY' },
    { semantic_key: 'despesa_11', label: 'Outras Despesas', field_type: 'MONEY' },
  ],
  // Outras abas serão criadas dinamicamente baseadas nos dados existentes
};

export async function createMissingFormsAndFields(branchId: string) {
  console.log('🔧 Criando forms e fields para períodos sem dados...\n');

  // 1. Buscar todos os períodos do branch
  const periodsResult = await db.execute(sql`
    SELECT id, month, year
    FROM manual_entry_periods
    WHERE branch_id = ${branchId}
    ORDER BY year, month
  `);
  const periods = periodsResult.rows as Array<{ id: string; month: number; year: number }>;
  console.log(`📅 Total de períodos: ${periods.length}`);

  // 2. Buscar um período modelo (que já tem dados)
  const modelPeriodResult = await db.execute(sql`
    SELECT DISTINCT p.id as period_id
    FROM manual_entry_periods p
    JOIN manual_forms f ON f.period_id = p.id
    JOIN manual_fields mf ON mf.form_id = f.id
    WHERE p.branch_id = ${branchId}
    LIMIT 1
  `);
  
  if (modelPeriodResult.rows.length === 0) {
    console.log('❌ Nenhum período modelo encontrado com dados!');
    return;
  }

  const modelPeriodId = (modelPeriodResult.rows[0] as any).period_id;
  console.log(`📋 Usando período modelo: ${modelPeriodId}\n`);

  // 3. Buscar estrutura do período modelo (forms e fields)
  const modelFormsResult = await db.execute(sql`
    SELECT id, tab_name
    FROM manual_forms
    WHERE period_id = ${modelPeriodId}
  `);
  const modelForms = modelFormsResult.rows as Array<{ id: string; tab_name: string }>;
  console.log(`📑 Forms no modelo: ${modelForms.length}`);

  const modelFields: Record<string, Array<any>> = {};
  for (const form of modelForms) {
    const fieldsResult = await db.execute(sql`
      SELECT semantic_key, label, field_type, display_order
      FROM manual_fields
      WHERE form_id = ${form.id}
      ORDER BY display_order
    `);
    modelFields[form.tab_name] = fieldsResult.rows;
  }

  console.log('📝 Campos por aba:');
  Object.entries(modelFields).forEach(([tab, fields]) => {
    console.log(`  ${tab}: ${fields.length} campos`);
  });

  // 4. Para cada período, verificar se tem forms/fields
  let periodsCreated = 0;
  let formsCreated = 0;
  let fieldsCreated = 0;

  for (const period of periods) {
    // Verificar se período já tem forms
    const existingFormsResult = await db.execute(sql`
      SELECT COUNT(*) as count
      FROM manual_forms
      WHERE period_id = ${period.id}
    `);
    const hasData = (existingFormsResult.rows[0] as any).count > 0;

    if (hasData) {
      // Período já tem dados, pular
      continue;
    }

    console.log(`\n🆕 Criando estrutura para ${period.month}/${period.year}...`);
    periodsCreated++;

    // Criar forms e fields para este período
    for (const [tabName, fields] of Object.entries(modelFields)) {
      // Criar form
      const formResult = await db.execute(sql`
        INSERT INTO manual_forms (period_id, tab_name)
        VALUES (${period.id}, ${tabName})
        RETURNING id
      `);
      const formId = (formResult.rows[0] as any).id;
      formsCreated++;

      // Criar fields
      for (const field of fields as any[]) {
        await db.execute(sql`
          INSERT INTO manual_fields (
            form_id, 
            tab_name, 
            semantic_key, 
            label, 
            field_type,
            display_order
          )
          VALUES (
            ${formId},
            ${tabName},
            ${field.semantic_key},
            ${field.label},
            ${field.field_type},
            ${field.display_order}
          )
        `);
        fieldsCreated++;
      }

      console.log(`  ✓ ${tabName}: ${fields.length} campos`);
    }
  }

  console.log('\n📊 RESUMO:');
  console.log(`Períodos criados: ${periodsCreated}`);
  console.log(`Forms criados: ${formsCreated}`);
  console.log(`Fields criados: ${fieldsCreated}`);
}

// Executar se chamado diretamente
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  const branchId = process.argv[2] || 'b70f1afe-a999-4a43-8d06-e3626ec3f598';

  createMissingFormsAndFields(branchId)
    .then(() => {
      console.log('\n✅ Estrutura criada com sucesso!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Erro:', error);
      process.exit(1);
    });
}
