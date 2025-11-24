import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { db } from './server/db';
import { tenants, branches, manualEntryPeriods, manualForms, manualFields, manualFieldValues } from '@shared/schema';

console.log('🚀 IMPORTAÇÃO CORRIGIDA - SEM FILTROS\n');

const buffer = fs.readFileSync('attached_assets/template-dados-financeiros_1763992193030.xlsx');
const workbook = XLSX.read(buffer, { type: 'buffer' });

async function importData() {
  try {
    // 1. Tenant e Branch
    let tenant = await db.query.tenants.findFirst();
    if (!tenant) {
      const res = await db.insert(tenants).values({
        name: 'Empresa Teste',
        industry: 'Manufacturing',
        size: 'Medium'
      }).returning();
      tenant = res[0];
    }

    let branch = await db.query.branches.findFirst({ where: (b) => b.tenantId === tenant.id });
    if (!branch) {
      const res = await db.insert(branches).values({
        tenantId: tenant.id,
        name: 'Matriz',
        isActive: true
      }).returning();
      branch = res[0];
    }

    console.log(`✅ Tenant: ${tenant.id}`);
    console.log(`✅ Branch: ${branch.id}\n`);

    const periodsMap = new Map<string, string>();
    const formsMap = new Map<string, string>();
    const fieldsMap = new Map<string, string>();
    const valuesToInsert: any[] = [];
    let totalValues = 0;

    // 2. Criar períodos
    const usedPeriods = new Set<string>();
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      if (!data || data.length < 2) continue;

      const headers = data[0] || [];
      for (let colIdx = 2; colIdx < headers.length; colIdx++) {
        const monthStr = headers[colIdx];
        if (!monthStr) continue;

        const yearMatch = monthStr.match(/(\d{4})/);
        const yearFull = yearMatch ? yearMatch[1] : '2025';
        const monthNum = getMonthNumber(monthStr);
        if (!monthNum) continue;

        const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;
        if (!usedPeriods.has(periodKey)) {
          usedPeriods.add(periodKey);

          const existing = await db.query.manualEntryPeriods.findFirst({
            where: (p) => p.branchId === branch.id && p.year === parseInt(yearFull) && p.month === monthNum
          });
          if (!existing) {
            const res = await db.insert(manualEntryPeriods).values({
              branchId: branch.id,
              month: monthNum,
              year: parseInt(yearFull),
              currency: 'BRL'
            }).returning();
            periodsMap.set(periodKey, res[0].id);
          } else {
            periodsMap.set(periodKey, existing.id);
          }
        }
      }
    }

    console.log(`✅ Períodos: ${periodsMap.size}\n`);

    // 3. Processar todas as abas SEM FILTRO
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      if (!data || data.length < 2) continue;

      const headers = data[0] || [];
      console.log(`📋 ${sheetName}...`);
      let sheetValues = 0;

      // Processar cada linha (TODOS os campos, sem filtro)
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];

        if (!semanticKey) continue;

        // Processar cada mês (coluna)
        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];

          // ✅ SEM FILTRO - aceita QUALQUER valor não-vazio
          if (!monthStr || value === undefined || value === null || value === '') {
            continue;
          }

          const yearMatch = monthStr.match(/(\d{4})/);
          const yearFull = yearMatch ? yearMatch[1] : '2025';
          const monthNum = getMonthNumber(monthStr);
          if (!monthNum) continue;

          const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;
          const periodId = periodsMap.get(periodKey);
          if (!periodId) continue;

          // Criar ou obter formulário
          const formKey = `${periodId}:${sheetName}`;
          if (!formsMap.has(formKey)) {
            const existing = await db.query.manualForms.findFirst({
              where: (f) => f.periodId === periodId
            });
            if (existing) {
              formsMap.set(formKey, existing.id);
            } else {
              const res = await db.insert(manualForms).values({
                periodId: periodId,
                status: 'DRAFT'
              }).returning();
              formsMap.set(formKey, res[0].id);
            }
          }

          const formId = formsMap.get(formKey)!;

          // Criar ou obter campo
          const fieldKey = `${formId}:${semanticKey}`;
          if (!fieldsMap.has(fieldKey)) {
            const existing = await db.query.manualFields.findFirst({
              where: (f) => f.formId === formId && f.semanticKey === semanticKey
            });
            if (existing) {
              fieldsMap.set(fieldKey, existing.id);
            } else {
              const res = await db.insert(manualFields).values({
                formId: formId,
                tabName: sheetName,
                fieldKey: semanticKey,
                semanticKey: semanticKey,
                label: label || semanticKey,
                fieldType: 'MONEY',
                displayOrder: rowIdx,
                isActive: true
              }).returning();
              fieldsMap.set(fieldKey, res[0].id);
            }
          }

          const fieldId = fieldsMap.get(fieldKey)!;

          // Adicionar valor
          valuesToInsert.push({
            fieldId: fieldId,
            value: String(Math.round(parseFloat(value))),
            valueType: 'MONEY'
          });

          totalValues++;
          sheetValues++;
        }
      }

      console.log(`   ✅ ${sheetValues} valores`);
    }

    // 4. Batch insert
    if (valuesToInsert.length > 0) {
      const BATCH_SIZE = 2000;
      for (let i = 0; i < valuesToInsert.length; i += BATCH_SIZE) {
        const batch = valuesToInsert.slice(i, i + BATCH_SIZE);
        await db.insert(manualFieldValues).values(batch);
        console.log(`   Inseridos ${i + batch.length}/${valuesToInsert.length}`);
      }
    }

    console.log(`\n✅ CONCLUÍDO!
   Total de valores: ${totalValues}`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  }
}

function getMonthNumber(monthStr: string): number {
  const months: Record<string, number> = {
    'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
    'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12,
    'janeiro': 1, 'fevereiro': 2, 'março': 3, 'abril': 4, 'maio': 5, 'junho': 6,
    'julho': 7, 'agosto': 8, 'setembro': 9, 'outubro': 10, 'novembro': 11, 'dezembro': 12
  };
  for (const [key, val] of Object.entries(months)) {
    if (monthStr.toLowerCase().includes(key)) return val;
  }
  return 0;
}

importData();
