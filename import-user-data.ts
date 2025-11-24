import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { db } from './server/db';
import { tenants, branches, manualEntryPeriods, manualForms, manualFields, manualFieldValues } from '@shared/schema';
import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping';

console.log('📥 IMPORTANDO DADOS DO USUÁRIO\n');

const excelFile = 'attached_assets/template-dados-financeiros_1763992193030.xlsx';
const buffer = fs.readFileSync(excelFile);
const workbook = XLSX.read(buffer, { type: 'buffer' });

console.log(`✅ Excel: ${workbook.SheetNames.join(', ')}\n`);

async function importData() {
  try {
    // 1. Tenant
    let tenant = await db.query.tenants.findFirst();
    if (!tenant) {
      const res = await db.insert(tenants).values({
        name: 'Empresa de Teste',
        industry: 'Manufacturing',
        size: 'Medium'
      }).returning();
      tenant = res[0];
    }
    console.log(`✅ Tenant: ${tenant.id}`);

    // 2. Branch
    let branch = await db.query.branches.findFirst({ where: (b) => b.tenantId === tenant.id });
    if (!branch) {
      const res = await db.insert(branches).values({
        tenantId: tenant.id,
        name: 'Matriz',
        isActive: true
      }).returning();
      branch = res[0];
    }
    console.log(`✅ Branch: ${branch.id}\n`);

    const periodsMap = new Map<string, string>();
    const formsMap = new Map<string, string>();
    let totalValues = 0;
    let totalFields = 0;

    // 3. Processar abas
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      
      if (!data || data.length < 3) continue;

      const headers = data[0] || [];
      console.log(`📋 ${sheetName}: ${headers.length - 2} meses`);

      // Processar linhas
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];

        if (!semanticKey) continue;

        const fieldMapping = SEMANTIC_KEYS_MIGRATION.find(
          m => m.tab === sheetName && m.newKey === semanticKey
        );

        if (!fieldMapping || fieldMapping.fieldType !== 'MONEY') continue;

        // Processar cada mês
        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];

          if (!monthStr || !value || isNaN(value)) continue;

          const yearMatch = monthStr.match(/(\d{4})/);
          const yearFull = yearMatch ? yearMatch[1] : '2025';
          const monthNum = getMonthNumber(monthStr);
          
          if (!monthNum) continue;

          const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;

          // Criar período
          if (!periodsMap.has(periodKey)) {
            const pRes = await db.insert(manualEntryPeriods).values({
              branchId: branch.id,
              month: monthNum,
              year: parseInt(yearFull),
              currency: 'BRL'
            }).returning();
            periodsMap.set(periodKey, pRes[0].id);
          }

          // Criar formulário
          const periodId = periodsMap.get(periodKey)!;
          const formKey = `${periodId}:${sheetName}`;
          
          if (!formsMap.has(formKey)) {
            const fRes = await db.insert(manualForms).values({
              periodId: periodId,
              status: 'DRAFT'
            }).returning();
            formsMap.set(formKey, fRes[0].id);
          }

          const formId = formsMap.get(formKey)!;

          // Criar ou obter campo
          const fieldKey = `${formId}:${semanticKey}`;
          const existingField = await db.query.manualFields.findFirst({
            where: (f) => f.formId === formId && f.semanticKey === semanticKey
          });

          let field = existingField;
          if (!field) {
            const fieldRes = await db.insert(manualFields).values({
              formId: formId,
              tabName: sheetName,
              fieldKey: semanticKey,
              semanticKey: semanticKey,
              label: label || semanticKey,
              fieldType: 'MONEY',
              displayOrder: totalFields++,
              isActive: true
            }).returning();
            field = fieldRes[0];
          }

          // Inserir valor
          await db.insert(manualFieldValues).values({
            fieldId: field.id,
            value: String(Math.round(value)),
            valueType: 'MONEY'
          });

          totalValues++;
        }
      }
    }

    console.log(`\n✅ IMPORTAÇÃO CONCLUÍDA!
   Períodos: ${periodsMap.size}
   Formulários: ${formsMap.size}
   Campos: ${totalFields}
   Valores: ${totalValues}`);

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
