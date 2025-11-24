import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { db } from './server/db';
import { tenants, branches, manualEntryPeriods, manualForms, manualFields, manualFieldValues } from '@shared/schema';
import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping';

console.log('⚡ IMPORTAÇÃO RÁPIDA COM BATCH INSERTS\n');

const excelFile = 'attached_assets/template-dados-financeiros_1763992193030.xlsx';
const buffer = fs.readFileSync(excelFile);
const workbook = XLSX.read(buffer, { type: 'buffer' });

async function importData() {
  try {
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

    // Batch 1: Criar todos os períodos
    const periodPromises: Promise<any>[] = [];
    const usedPeriods = new Set<string>();

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      if (!data || data.length < 3) continue;

      const headers = data[0] || [];
      for (let colIdx = 2; colIdx < headers.length; colIdx++) {
        const monthStr = headers[colIdx];
        const yearMatch = monthStr.match(/(\d{4})/);
        const yearFull = yearMatch ? yearMatch[1] : '2025';
        const monthNum = getMonthNumber(monthStr);
        if (!monthNum) continue;

        const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;
        if (!usedPeriods.has(periodKey)) {
          usedPeriods.add(periodKey);
          
          periodPromises.push(
            (async () => {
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
            })()
          );
        }
      }
    }

    await Promise.all(periodPromises);
    console.log(`✅ Períodos criados: ${periodsMap.size}\n`);

    // Batch 2: Processar todas as abas
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      if (!data || data.length < 3) continue;

      const headers = data[0] || [];
      console.log(`📋 ${sheetName}...`);

      // Batch 2a: Criar campos da aba
      const fieldPromises: Promise<any>[] = [];
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];
        if (!semanticKey) continue;

        const fieldMapping = SEMANTIC_KEYS_MIGRATION.find(
          m => m.tab === sheetName && m.newKey === semanticKey
        );
        if (!fieldMapping || fieldMapping.fieldType !== 'MONEY') continue;

        // Encontrar um período para esta aba para criar o formulário
        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];
          if (!monthStr || !value || isNaN(value)) continue;

          const yearMatch = monthStr.match(/(\d{4})/);
          const yearFull = yearMatch ? yearMatch[1] : '2025';
          const monthNum = getMonthNumber(monthStr);
          if (!monthNum) continue;

          const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;
          const periodId = periodsMap.get(periodKey);
          if (!periodId) continue;

          const formKey = `${periodId}:${sheetName}`;
          if (!formsMap.has(formKey)) {
            fieldPromises.push(
              (async () => {
                const existing = await db.query.manualForms.findFirst({
                  where: (f) => f.periodId === periodId
                });
                if (!existing) {
                  const fRes = await db.insert(manualForms).values({
                    periodId: periodId,
                    status: 'DRAFT'
                  }).returning();
                  formsMap.set(formKey, fRes[0].id);
                } else {
                  formsMap.set(formKey, existing.id);
                }
              })()
            );
          }
          break; // Só precisa de um mês para criar o formulário
        }
      }

      await Promise.all(fieldPromises);

      // Batch 2b: Processar valores
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];
        if (!semanticKey) continue;

        const fieldMapping = SEMANTIC_KEYS_MIGRATION.find(
          m => m.tab === sheetName && m.newKey === semanticKey
        );
        if (!fieldMapping || fieldMapping.fieldType !== 'MONEY') continue;

        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];
          if (!monthStr || !value || isNaN(value)) continue;

          const yearMatch = monthStr.match(/(\d{4})/);
          const yearFull = yearMatch ? yearMatch[1] : '2025';
          const monthNum = getMonthNumber(monthStr);
          if (!monthNum) continue;

          const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;
          const periodId = periodsMap.get(periodKey);
          if (!periodId) continue;

          const formKey = `${periodId}:${sheetName}`;
          const formId = formsMap.get(formKey);
          if (!formId) continue;

          const fieldKey = `${formId}:${semanticKey}`;
          if (!fieldsMap.has(fieldKey)) {
            const fRes = await db.insert(manualFields).values({
              formId: formId,
              tabName: sheetName,
              fieldKey: semanticKey,
              semanticKey: semanticKey,
              label: label || semanticKey,
              fieldType: 'MONEY',
              displayOrder: rowIdx,
              isActive: true
            }).returning();
            fieldsMap.set(fieldKey, fRes[0].id);
          }

          const fieldId = fieldsMap.get(fieldKey)!;
          valuesToInsert.push({
            fieldId: fieldId,
            value: String(Math.round(value)),
            valueType: 'MONEY'
          });

          totalValues++;
        }
      }
    }

    // Batch insert de todos os valores
    if (valuesToInsert.length > 0) {
      const BATCH_SIZE = 1000;
      for (let i = 0; i < valuesToInsert.length; i += BATCH_SIZE) {
        const batch = valuesToInsert.slice(i, i + BATCH_SIZE);
        await db.insert(manualFieldValues).values(batch);
      }
    }

    console.log(`\n✅ IMPORTAÇÃO CONCLUÍDA!
   Valores inseridos: ${totalValues}`);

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
