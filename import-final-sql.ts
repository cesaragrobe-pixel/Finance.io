import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { pool } from './server/db';

console.log('⚡ IMPORTAÇÃO ULTRA-RÁPIDA (SQL PURO)\n');

const buffer = fs.readFileSync('attached_assets/template-dados-financeiros_1763992193030.xlsx');
const workbook = XLSX.read(buffer, { type: 'buffer' });

async function importFast() {
  const client = await pool.connect();
  try {
    // 1. Garantir que tenant/branch existem
    const tenantRes = await client.query('SELECT id FROM tenants LIMIT 1');
    const tenantId = tenantRes.rows[0].id;

    const branchRes = await client.query('SELECT id FROM branches WHERE tenant_id = $1 LIMIT 1', [tenantId]);
    let branchId = branchRes.rows[0]?.id;

    if (!branchId) {
      const res = await client.query(
        'INSERT INTO branches (tenant_id, name, is_active) VALUES ($1, $2, true) RETURNING id',
        [tenantId, 'Matriz']
      );
      branchId = res.rows[0].id;
    }

    // 2. Agrupar tudo para insertar em uma transação
    const allValues: any[] = [];
    const periodsToCreate = new Map();
    const formsToCreate = new Map();
    const fieldsToCreate: any[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      if (!data || data.length < 2) continue;

      const headers = data[0];

      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];
        if (!semanticKey) continue;

        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];
          if (!monthStr || !value) continue;

          const yearMatch = monthStr.match(/(\d{4})/);
          const year = parseInt(yearMatch?.[1] || '2025');
          const month = getMonthNum(monthStr);
          if (!month) continue;

          const periodKey = `${year}-${month}`;
          const formKey = `${periodKey}:${sheetName}`;
          const fieldKey = `${formKey}:${semanticKey}`;

          if (!periodsToCreate.has(periodKey)) {
            periodsToCreate.set(periodKey, { year, month, branchId });
          }
          if (!formsToCreate.has(formKey)) {
            formsToCreate.set(formKey, { periodKey, sheetName });
          }

          fieldsToCreate.push({
            formKey,
            sheetName,
            semanticKey,
            label: label || semanticKey,
            value: Math.round(parseFloat(value))
          });
        }
      }
    }

    // 3. Criar períodos
    for (const [key, data] of periodsToCreate) {
      const res = await client.query(
        `INSERT INTO manual_entry_periods (branch_id, year, month, currency)
         SELECT $1, $2, $3, 'BRL'
         WHERE NOT EXISTS (SELECT 1 FROM manual_entry_periods WHERE branch_id = $1 AND year = $2 AND month = $3)
         RETURNING id`,
        [data.branchId, data.year, data.month]
      );
      if (res.rows[0]) periodsToCreate.set(key, { ...data, id: res.rows[0].id });
    }

    // 4. Criar formulários
    for (const [key, data] of formsToCreate) {
      const periodData = periodsToCreate.get(data.periodKey);
      if (!periodData?.id) continue;

      const res = await client.query(
        `INSERT INTO manual_forms (period_id, status)
         SELECT $1, 'DRAFT'
         WHERE NOT EXISTS (SELECT 1 FROM manual_forms WHERE period_id = $1)
         RETURNING id`,
        [periodData.id]
      );
      if (res.rows[0]) formsToCreate.set(key, { ...data, id: res.rows[0].id });
    }

    // 5. Criar campos e insertar valores em massa
    console.log('📊 Processando campos e valores...\n');
    let batchCount = 0;

    for (const fieldData of fieldsToCreate) {
      const formData = formsToCreate.get(fieldData.formKey);
      if (!formData?.id) continue;

      const fieldRes = await client.query(
        `INSERT INTO manual_fields (form_id, tab_name, field_key, semantic_key, label, field_type, display_order, is_active)
         VALUES ($1, $2, $3, $4, $5, 'MONEY', 0, true)
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [formData.id, fieldData.sheetName, fieldData.semanticKey, fieldData.semanticKey, fieldData.label]
      );

      let fieldId = fieldRes.rows[0]?.id;
      if (!fieldId) {
        const existing = await client.query(
          'SELECT id FROM manual_fields WHERE form_id = $1 AND semantic_key = $2',
          [formData.id, fieldData.semanticKey]
        );
        fieldId = existing.rows[0]?.id;
      }

      if (fieldId) {
        await client.query(
          `INSERT INTO manual_field_values (field_id, value, value_type) VALUES ($1, $2, 'MONEY')`,
          [fieldId, String(fieldData.value)]
        );
        batchCount++;
        if (batchCount % 500 === 0) console.log(`   ✅ ${batchCount} valores`);
      }
    }

    console.log(`\n✅ IMPORTAÇÃO CONCLUÍDA: ${batchCount} valores`);
    process.exit(0);

  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  } finally {
    client.release();
  }
}

function getMonthNum(str: string): number {
  const m = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
    janeiro: 1, fevereiro: 2, março: 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12 };
  for (const [k, v] of Object.entries(m)) {
    if (str.toLowerCase().includes(k)) return v;
  }
  return 0;
}

importFast();
