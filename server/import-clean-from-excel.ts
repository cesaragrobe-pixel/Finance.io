import XLSX from 'xlsx';
import { db } from './db';
import { sql } from 'drizzle-orm';

const BRANCH_ID = 'b70f1afe-a999-4a43-8d06-e3626ec3f598';
// FONTE OFICIAL - NÃO ALTERAR SEM CONFIRMAÇÃO DO USUÁRIO
const EXCEL_PATH = 'attached_assets/DADOS REAIS PARA BENCO DE DADOS_1764115969894.xlsx';

interface MonthInfo {
  month: number;
  year: number;
  colIndex: number;
}

interface FieldData {
  semanticKey: string;
  label: string;
  tabName: string;
}

interface ValueData {
  semanticKey: string;
  month: number;
  year: number;
  value: number;
}

function parseMonthHeader(header: string): { month: number; year: number } | null {
  const monthMap: { [key: string]: number } = {
    'jan': 1, 'fev': 2, 'mar': 3, 'abr': 4, 'mai': 5, 'jun': 6,
    'jul': 7, 'ago': 8, 'set': 9, 'out': 10, 'nov': 11, 'dez': 12
  };
  
  const match = header.match(/^(\w+)\s+de\s+(\d{4})$/i);
  if (!match) return null;
  
  const monthName = match[1].toLowerCase();
  const year = parseInt(match[2]);
  const month = monthMap[monthName];
  
  if (!month || !year) return null;
  return { month, year };
}

async function importCleanFromExcel() {
  console.log('🧹 Importação LIMPA da planilha Excel\n');

  // 1. Ler Excel
  const workbook = XLSX.readFile(EXCEL_PATH);
  console.log(`📊 Abas: ${workbook.SheetNames.join(', ')}\n`);

  // 2. Extrair estrutura de meses (da primeira aba)
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const firstData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];
  const headers = firstData[0] as string[];
  
  const months: MonthInfo[] = [];
  for (let i = 2; i < headers.length; i++) {
    const parsed = parseMonthHeader(String(headers[i] || ''));
    if (parsed) {
      months.push({ ...parsed, colIndex: i });
    }
  }
  console.log(`📅 Meses encontrados: ${months.length}`);
  console.log(`   Primeiro: ${months[0]?.month}/${months[0]?.year}`);
  console.log(`   Último: ${months[months.length-1]?.month}/${months[months.length-1]?.year}\n`);

  // 3. Extrair campos e valores de todas as abas
  const allFields: FieldData[] = [];
  const allValues: ValueData[] = [];
  
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    console.log(`📋 Aba: ${sheetName}`);
    let fieldCount = 0;
    let valueCount = 0;
    
    for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
      const row = data[rowIdx];
      const semanticKey = String(row[0] || '').trim();
      const label = String(row[1] || '').trim();
      
      if (!semanticKey || !label) continue;
      
      // Registrar campo
      if (!allFields.find(f => f.semanticKey === semanticKey)) {
        allFields.push({ semanticKey, label, tabName: sheetName });
        fieldCount++;
      }
      
      // Extrair valores para cada mês
      for (const monthInfo of months) {
        const cellValue = row[monthInfo.colIndex];
        if (cellValue !== undefined && cellValue !== null && cellValue !== '') {
          const numValue = parseFloat(String(cellValue));
          if (!isNaN(numValue) && numValue !== 0) {
            allValues.push({
              semanticKey,
              month: monthInfo.month,
              year: monthInfo.year,
              value: numValue
            });
            valueCount++;
          }
        }
      }
    }
    console.log(`   Campos: ${fieldCount}, Valores: ${valueCount}`);
  }
  
  console.log(`\n📊 TOTAIS EXTRAÍDOS:`);
  console.log(`   Campos únicos: ${allFields.length}`);
  console.log(`   Valores: ${allValues.length}\n`);

  // 4. Criar períodos no banco
  console.log('💾 Criando períodos...');
  const periodIds: Map<string, string> = new Map();
  
  for (const monthInfo of months) {
    const key = `${monthInfo.year}-${monthInfo.month}`;
    const result = await db.execute(sql`
      INSERT INTO manual_entry_periods (branch_id, month, year)
      VALUES (${BRANCH_ID}, ${monthInfo.month}, ${monthInfo.year})
      RETURNING id
    `);
    periodIds.set(key, (result.rows[0] as any).id);
  }
  console.log(`   ✅ ${periodIds.size} períodos criados`);

  // 5. Criar forms (1 por período)
  console.log('💾 Criando forms...');
  const formIds: Map<string, string> = new Map();
  
  for (const [key, periodId] of periodIds) {
    const result = await db.execute(sql`
      INSERT INTO manual_forms (period_id, status)
      VALUES (${periodId}, 'DRAFT')
      RETURNING id
    `);
    formIds.set(key, (result.rows[0] as any).id);
  }
  console.log(`   ✅ ${formIds.size} forms criados`);

  // 6. Criar campos para cada form
  console.log('💾 Criando campos...');
  const fieldIds: Map<string, string> = new Map(); // key: formId-semanticKey
  
  for (const [periodKey, formId] of formIds) {
    for (const field of allFields) {
      const result = await db.execute(sql`
        INSERT INTO manual_fields (
          form_id, tab_name, field_key, semantic_key, label, 
          field_type, display_order, is_user_created
        )
        VALUES (
          ${formId}, ${field.tabName}, gen_random_uuid(), ${field.semanticKey},
          ${field.label}, 'MONEY', 0, false
        )
        RETURNING id
      `);
      const fieldId = (result.rows[0] as any).id;
      fieldIds.set(`${periodKey}-${field.semanticKey}`, fieldId);
    }
  }
  console.log(`   ✅ ${fieldIds.size} campos criados`);

  // 7. Inserir valores em batch
  console.log('💾 Inserindo valores...');
  let insertedCount = 0;
  const batchSize = 500;
  
  for (let i = 0; i < allValues.length; i += batchSize) {
    const batch = allValues.slice(i, i + batchSize);
    
    for (const val of batch) {
      const periodKey = `${val.year}-${val.month}`;
      const fieldKey = `${periodKey}-${val.semanticKey}`;
      const fieldId = fieldIds.get(fieldKey);
      
      if (fieldId) {
        await db.execute(sql`
          INSERT INTO manual_field_values (field_id, value)
          VALUES (${fieldId}, ${String(val.value)})
        `);
        insertedCount++;
      }
    }
    console.log(`   ✓ ${Math.min(i + batchSize, allValues.length)}/${allValues.length}`);
  }
  
  console.log(`\n🎉 IMPORTAÇÃO CONCLUÍDA!`);
  console.log(`   Períodos: ${periodIds.size}`);
  console.log(`   Forms: ${formIds.size}`);
  console.log(`   Campos: ${fieldIds.size}`);
  console.log(`   Valores: ${insertedCount}`);

  // 8. Validação
  const validation = await db.execute(sql`
    SELECT 
      COUNT(DISTINCT p.id) as periods,
      COUNT(DISTINCT f.id) as forms,
      COUNT(DISTINCT mf.id) as fields,
      COUNT(DISTINCT mfv.id) as values
    FROM manual_entry_periods p
    LEFT JOIN manual_forms f ON f.period_id = p.id
    LEFT JOIN manual_fields mf ON mf.form_id = f.id
    LEFT JOIN manual_field_values mfv ON mfv.field_id = mf.id
    WHERE p.branch_id = ${BRANCH_ID}
  `);
  
  const stats = validation.rows[0] as any;
  console.log(`\n✅ VALIDAÇÃO:`);
  console.log(`   Períodos: ${stats.periods}`);
  console.log(`   Forms: ${stats.forms}`);
  console.log(`   Campos: ${stats.fields}`);
  console.log(`   Valores: ${stats.values}`);
}

importCleanFromExcel()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Erro:', err);
    process.exit(1);
  });
