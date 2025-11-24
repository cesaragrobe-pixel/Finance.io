import { db } from './db';
import { sql } from 'drizzle-orm';

const BRANCH_ID = 'b70f1afe-a999-4a43-8d06-e3626ec3f598';

async function replicatePeriodStructure() {
  console.log('🔄 Replicando estrutura para períodos vazios...\n');

  // 1. Encontrar período modelo
  const modelResult = await db.execute(sql`
    SELECT DISTINCT p.id
    FROM manual_entry_periods p
    JOIN manual_forms f ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
    LIMIT 1
  `);
  
  if (modelResult.rows.length === 0) {
    console.log('❌ Nenhum período modelo encontrado!');
    return;
  }

  const modelPeriodId = (modelResult.rows[0] as any).id;
  console.log(`📋 Período modelo: ${modelPeriodId}\n`);

  // 2. Buscar forms do modelo
  const formsResult = await db.execute(sql`
    SELECT id, period_id
    FROM manual_forms
    WHERE period_id = ${modelPeriodId}
  `);
  const modelForms = formsResult.rows as Array<{ id: string; period_id: string }>;
  console.log(`📄 Forms no modelo: ${modelForms.length}\n`);

  // 3. Buscar períodos vazios
  const emptyPeriodsResult = await db.execute(sql`
    SELECT p.id, p.month, p.year
    FROM manual_entry_periods p
    LEFT JOIN manual_forms f ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
      AND f.id IS NULL
    ORDER BY p.year, p.month
  `);
  const emptyPeriods = emptyPeriodsResult.rows as Array<{ id: string; month: number; year: number }>;
  console.log(`🎯 Períodos vazios: ${emptyPeriods.length}\n`);

  // 4. Para cada período vazio
  for (const period of emptyPeriods) {
    console.log(`📅 ${period.month}/${period.year}`);

    // Para cada form do modelo
    for (const modelForm of modelForms) {
      // Criar novo form
      const newFormResult = await db.execute(sql`
        INSERT INTO manual_forms (period_id, status)
        VALUES (${period.id}, 'DRAFT')
        RETURNING id
      `);
      const newFormId = (newFormResult.rows[0] as any).id;

      // Copiar todos os fields do model form para o novo form
      await db.execute(sql`
        INSERT INTO manual_fields (
          form_id,
          tab_name,
          field_key,
          semantic_key,
          label,
          field_type,
          parent_field_id,
          display_order,
          is_user_created
        )
        SELECT 
          ${newFormId},
          tab_name,
          gen_random_uuid(),  -- Gerar novo field_key para cada campo
          semantic_key,
          label,
          field_type,
          NULL,  -- parent_field_id será preenchido depois se necessário
          display_order,
          is_user_created
        FROM manual_fields
        WHERE form_id = ${modelForm.id}
      `);
    }

    console.log(`  ✅ ${modelForms.length} forms criados`);
  }

  // 5. Validação final
  const finalCount = await db.execute(sql`
    SELECT COUNT(DISTINCT p.id) as periods_with_forms
    FROM manual_entry_periods p
    JOIN manual_forms f ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
  `);

  console.log(`\n📊 RESUMO:`);
  console.log(`✅ Períodos com forms: ${(finalCount.rows[0] as any).periods_with_forms}/47`);
}

replicatePeriodStructure()
  .then(() => {
    console.log('\n✅ Replicação concluída!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
