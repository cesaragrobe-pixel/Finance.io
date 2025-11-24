import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { db } from './server/db';
import { manualEntryPeriods, manualForms, manualFields, manualFieldValues, tenants } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping';

console.log('📥 INICIANDO IMPORTAÇÃO DE DADOS DO USUÁRIO\n');

const excelFile = 'attached_assets/template-dados-financeiros_1763992193030.xlsx';

if (!fs.existsSync(excelFile)) {
  console.error('❌ Arquivo não encontrado:', excelFile);
  process.exit(1);
}

const workbook = XLSX.readFile(excelFile);
console.log(`✅ Excel aberto: ${workbook.SheetNames.length} abas`);
console.log(`   Abas: ${workbook.SheetNames.join(', ')}\n`);

async function importData() {
  try {
    // 1. Obter ou criar tenant (use primeiro tenant existente)
    let tenant = await db.query.tenants.findFirst();
    
    if (!tenant) {
      const result = await db.insert(tenants).values({
        name: 'Empresa de Teste',
        industry: 'Manufacturing',
        size: 'Medium'
      }).returning();
      tenant = result[0];
      console.log(`✅ Tenant criado: ${tenant.id}`);
    } else {
      console.log(`✅ Usando tenant existente: ${tenant.id}`);
    }

    // 2. Processar cada aba
    const periodsMap = new Map<string, string>(); // "2022-01" → periodId
    const fieldsMap = new Map<string, string>(); // "RECEITAS:produto_1" → fieldId
    let totalValues = 0;

    for (const sheetName of workbook.SheetNames) {
      console.log(`\n📋 Aba: ${sheetName}`);
      const sheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
      
      if (!data || data.length < 3) {
        console.log(`   ⚠️ Aba vazia ou com estrutura inválida`);
        continue;
      }

      // Primeiras 2 colunas são semantic_key e label
      const headers = data[0] || [];
      const monthHeaders = headers.slice(2); // Meses começam na coluna 3
      
      console.log(`   Campos: ${data.length - 1}, Meses: ${monthHeaders.length}`);

      // Processar cada linha de dados
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = row[0];
        const label = row[1];

        if (!semanticKey) continue;

        // Buscar mapping
        const fieldMapping = SEMANTIC_KEYS_MIGRATION.find(
          m => m.tab === sheetName && m.newKey === semanticKey
        );

        if (!fieldMapping || fieldMapping.fieldType !== 'MONEY') {
          continue; // Pular campos CALCULATED/COMPOSITE (são calculados)
        }

        // Processar cada mês
        for (let colIdx = 2; colIdx < row.length; colIdx++) {
          const monthStr = headers[colIdx];
          const value = row[colIdx];

          if (!monthStr || !value || isNaN(value)) continue;

          // Parse do mês (formato esperado: "jan/22", "feb/22", etc.)
          const [, year] = monthStr.match(/(\d{4})/) || ['', '2022'];
          const yearFull = year.length === 2 ? `20${year}` : year;
          const monthNum = getMonthNumber(monthStr);
          
          if (!monthNum) continue;

          const periodKey = `${yearFull}-${String(monthNum).padStart(2, '0')}`;

          // Criar período se não existir
          if (!periodsMap.has(periodKey)) {
            const startDate = new Date(parseInt(yearFull), monthNum - 1, 1);
            const endDate = new Date(parseInt(yearFull), monthNum, 0);
            
            const period = await db.insert(manualEntryPeriods).values({
              tenantId: tenant.id,
              name: monthStr.toUpperCase(),
              year: parseInt(yearFull),
              month: monthNum,
              startDate,
              endDate,
              isActive: true
            }).returning();
            
            periodsMap.set(periodKey, period[0].id);
            console.log(`   ✅ Período criado: ${monthStr}`);
          }

          totalValues++;
        }
      }
    }

    console.log(`\n📊 RESUMO:
   Períodos: ${periodsMap.size}
   Valores: ${totalValues}
   ✅ Importação estruturada com sucesso!`);

    console.log('\n⏭️ Próximos passos:');
    console.log('   1. Criar formulário manual para tenant');
    console.log('   2. Popular campos com os 91 MONEY fields');
    console.log('   3. Inserir valores nos meses');

  } catch (error) {
    console.error('❌ Erro na importação:', error);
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
