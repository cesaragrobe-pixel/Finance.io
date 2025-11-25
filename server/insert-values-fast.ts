import XLSX from 'xlsx';
import { db } from './db';
import { sql } from 'drizzle-orm';

const BRANCH_ID = 'b70f1afe-a999-4a43-8d06-e3626ec3f598';
const EXCEL_PATH = 'attached_assets/template-dados-financeiros_1763992193030.xlsx';

interface MonthInfo {
  month: number;
  year: number;
  colIndex: number;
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

async function insertValuesFast() {
  console.log('⚡ Inserção rápida de valores\n');

  // 1. Buscar mapeamento de campos existentes
  const fieldsResult = await db.execute(sql`
    SELECT mf.id, mf.semantic_key, p.month, p.year
    FROM manual_fields mf
    JOIN manual_forms f ON mf.form_id = f.id
    JOIN manual_entry_periods p ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
  `);
  
  const fieldMap = new Map<string, string>();
  for (const row of fieldsResult.rows as any[]) {
    const key = `${row.year}-${row.month}-${row.semantic_key}`;
    fieldMap.set(key, row.id);
  }
  console.log(`📂 ${fieldMap.size} campos encontrados no banco`);

  // 2. Limpar valores existentes
  await db.execute(sql`
    DELETE FROM manual_field_values 
    WHERE field_id IN (
      SELECT mf.id FROM manual_fields mf
      JOIN manual_forms f ON mf.form_id = f.id
      JOIN manual_entry_periods p ON f.period_id = p.id
      WHERE p.branch_id = ${BRANCH_ID}
    )
  `);
  console.log('🗑️ Valores antigos removidos');

  // 3. Ler Excel e extrair valores
  const workbook = XLSX.readFile(EXCEL_PATH);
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

  // 4. Coletar todos os valores para insert
  const valuesToInsert: { fieldId: string; value: string }[] = [];
  
  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
      const row = data[rowIdx];
      const semanticKey = String(row[0] || '').trim();
      
      if (!semanticKey) continue;
      
      for (const monthInfo of months) {
        const cellValue = row[monthInfo.colIndex];
        if (cellValue !== undefined && cellValue !== null && cellValue !== '') {
          const numValue = parseFloat(String(cellValue));
          if (!isNaN(numValue) && numValue !== 0) {
            const key = `${monthInfo.year}-${monthInfo.month}-${semanticKey}`;
            const fieldId = fieldMap.get(key);
            if (fieldId) {
              valuesToInsert.push({ fieldId, value: String(numValue) });
            }
          }
        }
      }
    }
  }

  console.log(`\n📊 ${valuesToInsert.length} valores a inserir`);

  // 5. Inserir em batches usando SQL raw
  const batchSize = 100;
  let inserted = 0;
  
  for (let i = 0; i < valuesToInsert.length; i += batchSize) {
    const batch = valuesToInsert.slice(i, i + batchSize);
    
    // Construir INSERT com múltiplos VALUES
    const valuesClause = batch.map(v => `('${v.fieldId}', '${v.value}')`).join(',');
    
    await db.execute(sql.raw(`
      INSERT INTO manual_field_values (field_id, value)
      VALUES ${valuesClause}
    `));
    
    inserted += batch.length;
    if (inserted % 500 === 0 || inserted === valuesToInsert.length) {
      console.log(`   ✓ ${inserted}/${valuesToInsert.length}`);
    }
  }

  console.log('\n🎉 Inserção concluída!');

  // 6. Validação
  const validation = await db.execute(sql`
    SELECT COUNT(*) as total FROM manual_field_values mfv
    JOIN manual_fields mf ON mfv.field_id = mf.id
    JOIN manual_forms f ON mf.form_id = f.id
    JOIN manual_entry_periods p ON f.period_id = p.id
    WHERE p.branch_id = ${BRANCH_ID}
  `);
  
  console.log(`✅ Valores no banco: ${(validation.rows[0] as any).total}`);
}

insertValuesFast()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('❌ Erro:', err);
    process.exit(1);
  });
