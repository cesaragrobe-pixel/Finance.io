import XLSX from 'xlsx';
import { db } from './db';
import { sql } from 'drizzle-orm';

const BRANCH_ID = 'b70f1afe-a999-4a43-8d06-e3626ec3f598';
const EXCEL_PATH = 'attached_assets/template-dados-financeiros_1763992193030.xlsx';

interface FieldTemplate {
  semantic_key: string;
  label: string;
  tab_name: string;
}

async function createAllFieldsFromExcel() {
  console.log('🔧 Criando campos baseados no Excel...\n');

  // 1. Ler estrutura do Excel
  const workbook = XLSX.readFile(EXCEL_PATH);
  console.log(`📊 Abas encontradas: ${workbook.SheetNames.join(', ')}\n`);

  // Extrair todos os campos de todas as abas
  const fieldTemplates: FieldTemplate[] = [];
  
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    if (data.length < 2) continue;
    
    // Linha 0 = header, a partir da linha 1 = dados
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const semanticKey = String(row[0] || '').trim();
      const label = String(row[1] || '').trim();
      
      if (semanticKey && label) {
        fieldTemplates.push({
          semantic_key: semanticKey,
          label: label,
          tab_name: sheetName
        });
      }
    }
  }

  console.log(`📝 Total de campos no Excel: ${fieldTemplates.length}\n`);

  // 2. Buscar todos os períodos e forms
  const periodsResult = await db.execute(sql`
    SELECT p.id as period_id, p.month, p.year, f.id as form_id
    FROM manual_entry_periods p
    LEFT JOIN manual_forms f ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
    ORDER BY p.year, p.month
  `);
  
  const periods = periodsResult.rows as Array<{
    period_id: string;
    month: number;
    year: number;
    form_id: string | null;
  }>;

  console.log(`📅 Períodos encontrados: ${periods.length}\n`);

  let formsCreated = 0;
  let fieldsCreated = 0;
  let periodsProcessed = 0;

  // 3. Para cada período
  for (const period of periods) {
    let formId = period.form_id;

    // Se não tem form, criar
    if (!formId) {
      const newFormResult = await db.execute(sql`
        INSERT INTO manual_forms (period_id, status)
        VALUES (${period.period_id}, 'DRAFT')
        RETURNING id
      `);
      formId = (newFormResult.rows[0] as any).id;
      formsCreated++;
    }

    // Verificar se já tem campos
    const existingFieldsResult = await db.execute(sql`
      SELECT semantic_key FROM manual_fields WHERE form_id = ${formId}
    `);
    const existingKeys = new Set(
      (existingFieldsResult.rows as any[]).map(r => r.semantic_key)
    );

    // Criar campos faltantes
    let camposCriados = 0;
    for (const template of fieldTemplates) {
      if (!existingKeys.has(template.semantic_key)) {
        await db.execute(sql`
          INSERT INTO manual_fields (
            form_id,
            tab_name,
            field_key,
            semantic_key,
            label,
            field_type,
            display_order,
            is_user_created
          )
          VALUES (
            ${formId},
            ${template.tab_name},
            gen_random_uuid(),
            ${template.semantic_key},
            ${template.label},
            'MONEY',
            0,
            false
          )
        `);
        camposCriados++;
        fieldsCreated++;
      }
    }

    if (camposCriados > 0) {
      console.log(`📅 ${period.month}/${period.year}: +${camposCriados} campos`);
      periodsProcessed++;
    }
  }

  console.log(`\n📊 RESUMO:`);
  console.log(`  Forms criados: ${formsCreated}`);
  console.log(`  Campos criados: ${fieldsCreated}`);
  console.log(`  Períodos atualizados: ${periodsProcessed}`);

  // 4. Validação final
  const finalCount = await db.execute(sql`
    SELECT COUNT(DISTINCT mf.semantic_key) as unique_keys,
           COUNT(*) as total_fields
    FROM manual_fields mf
    JOIN manual_forms f ON mf.form_id = f.id
    JOIN manual_entry_periods p ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
  `);

  const stats = finalCount.rows[0] as any;
  console.log(`\n✅ Validação:`);
  console.log(`  Semantic keys únicas: ${stats.unique_keys}`);
  console.log(`  Total de campos: ${stats.total_fields}`);
  console.log(`  Esperado: ${fieldTemplates.length} keys × 47 períodos = ${fieldTemplates.length * 47} campos`);
}

createAllFieldsFromExcel()
  .then(() => {
    console.log('\n🎉 Concluído!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
