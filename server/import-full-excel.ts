import XLSX from 'xlsx';
import { db } from './db';
import { sql } from 'drizzle-orm';

// Mapeamento de nomes de abas do Excel para tab_name do sistema
const TAB_MAPPING: Record<string, string> = {
  'RECEITAS': 'RECEITAS',
  'CUSTOS_VARIAVEIS': 'CUSTOS_VARIAVEIS',
  'DESPESAS': 'DESPESAS',
  'ESTOQUES': 'ESTOQUES',
  'IMOBILIZADO': 'IMOBILIZADO',
  'CAIXA_BANCOS': 'CAIXA_BANCOS',
  'CONTAS_RECEBER': 'CONTAS_RECEBER',
  'CONTAS_PAGAR': 'CONTAS_PAGAR',
  'RECEBIMENTOS': 'RECEBIMENTOS',
  'PAGAMENTOS': 'PAGAMENTOS'
};

// Normalizar nomes de meses do Excel para números
function parseMonthYear(monthString: string): { month: number; year: number } | null {
  // Formato esperado: "jan de 2022", "fev de 2022", etc.
  const match = monthString.toLowerCase().match(/(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez).*?(\d{4})/);
  if (!match) return null;

  const monthMap: Record<string, number> = {
    'jan': 1, 'fev': 2, 'mar': 3, 'abr': 4, 'mai': 5, 'jun': 6,
    'jul': 7, 'ago': 8, 'set': 9, 'out': 10, 'nov': 11, 'dez': 12
  };

  const month = monthMap[match[1]];
  const year = parseInt(match[2]);

  return { month, year };
}

interface ExcelRow {
  semantic_key: string;
  label: string;
  values: Array<{ month: number; year: number; value: string }>;
}

interface ImportStats {
  totalRows: number;
  totalValues: number;
  tabStats: Record<string, { rows: number; values: number }>;
  errors: string[];
}

export async function importFullExcel(
  excelPath: string,
  branchId: string
): Promise<ImportStats> {
  console.log('🚀 Iniciando importação completa do Excel...');
  console.log(`📁 Arquivo: ${excelPath}`);
  console.log(`🏢 Branch: ${branchId}`);

  const stats: ImportStats = {
    totalRows: 0,
    totalValues: 0,
    tabStats: {},
    errors: []
  };

  try {
    // Ler o arquivo Excel
    const workbook = XLSX.readFile(excelPath);
    console.log(`📊 Abas encontradas: ${workbook.SheetNames.join(', ')}`);

    // 1. Buscar todos os períodos do branch
    const periodsResult = await db.execute(sql`
      SELECT id, month, year
      FROM manual_entry_periods
      WHERE branch_id = ${branchId}
      ORDER BY year, month
    `);
    const periods = periodsResult.rows as Array<{ id: string; month: number; year: number }>;
    console.log(`📅 Períodos encontrados: ${periods.length}`);

    // Criar mapa de períodos (month-year -> period_id)
    const periodMap = new Map<string, string>();
    periods.forEach(p => {
      const key = `${p.month}-${p.year}`;
      periodMap.set(key, p.id);
    });

    // 2. Buscar todos os campos (fields) do branch
    const fieldsResult = await db.execute(sql`
      SELECT mf.id, mf.semantic_key, mf.tab_name, mf.form_id
      FROM manual_fields mf
      JOIN manual_forms fm ON mf.form_id = fm.id
      JOIN manual_entry_periods p ON fm.period_id = p.id
      WHERE p.branch_id = ${branchId}
    `);
    const fields = fieldsResult.rows as Array<{
      id: string;
      semantic_key: string;
      tab_name: string;
      form_id: string;
    }>;
    console.log(`📝 Campos encontrados: ${fields.length}`);

    // Criar mapa de campos (semantic_key-tab_name-period_id -> field_id)
    const fieldMap = new Map<string, string>();
    
    // Precisamos também mapear form_id para period_id
    const formToPeriodResult = await db.execute(sql`
      SELECT id as form_id, period_id
      FROM manual_forms
    `);
    const formToPeriod = new Map<string, string>();
    (formToPeriodResult.rows as Array<{ form_id: string; period_id: string }>).forEach(r => {
      formToPeriod.set(r.form_id, r.period_id);
    });

    fields.forEach(f => {
      const periodId = formToPeriod.get(f.form_id);
      if (periodId) {
        const key = `${f.semantic_key}-${f.tab_name}-${periodId}`;
        fieldMap.set(key, f.id);
      }
    });

    console.log(`🗺️ Mapa de campos criado: ${fieldMap.size} entradas`);

    // 3. Processar cada aba do Excel
    const valuesToInsert: Array<{ field_id: string; value: string }> = [];

    for (const sheetName of workbook.SheetNames) {
      const tabName = TAB_MAPPING[sheetName];
      if (!tabName) {
        console.log(`⚠️ Aba ${sheetName} não reconhecida, pulando...`);
        continue;
      }

      console.log(`\n📋 Processando aba: ${sheetName} (${tabName})`);

      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

      if (data.length < 2) {
        console.log(`  ⚠️ Aba vazia ou sem dados`);
        continue;
      }

      // Linha 0 = header (Semantic Key | Label | jan de 2022 | fev de 2022 | ...)
      const header = data[0];
      const monthColumns: Array<{ index: number; month: number; year: number }> = [];

      // Identificar colunas de meses
      for (let i = 2; i < header.length; i++) {
        const parsed = parseMonthYear(String(header[i]));
        if (parsed) {
          monthColumns.push({ index: i, ...parsed });
        }
      }

      console.log(`  📆 Meses identificados: ${monthColumns.length}`);

      let rowCount = 0;
      let valueCount = 0;

      // Processar cada linha de dados (a partir da linha 1)
      for (let rowIdx = 1; rowIdx < data.length; rowIdx++) {
        const row = data[rowIdx];
        const semanticKey = String(row[0] || '').trim();
        const label = String(row[1] || '').trim();

        if (!semanticKey || !label) {
          continue; // Linha vazia
        }

        rowCount++;

        // Processar cada mês
        for (const { index, month, year } of monthColumns) {
          const value = row[index];
          
          // Pular valores vazios, undefined ou zero
          if (value === undefined || value === null || value === '' || value === 0) {
            continue;
          }

          // Buscar period_id
          const periodKey = `${month}-${year}`;
          const periodId = periodMap.get(periodKey);
          
          if (!periodId) {
            stats.errors.push(`Período não encontrado: ${month}/${year} para ${semanticKey}`);
            continue;
          }

          // Buscar field_id
          const fieldKey = `${semanticKey}-${tabName}-${periodId}`;
          const fieldId = fieldMap.get(fieldKey);

          if (!fieldId) {
            stats.errors.push(`Campo não encontrado: ${semanticKey} em ${tabName} para período ${month}/${year}`);
            continue;
          }

          // Adicionar valor para inserção
          // Valores no Excel já estão em centavos (ex: 31726 = R$ 317,26)
          valuesToInsert.push({
            field_id: fieldId,
            value: String(value)
          });

          valueCount++;
        }
      }

      stats.tabStats[tabName] = { rows: rowCount, values: valueCount };
      stats.totalRows += rowCount;
      stats.totalValues += valueCount;

      console.log(`  ✅ ${rowCount} linhas, ${valueCount} valores extraídos`);
    }

    console.log(`\n💾 Total de valores a inserir: ${valuesToInsert.length}`);

    // 4. Inserir valores em batch (evitar duplicatas usando UPSERT)
    if (valuesToInsert.length > 0) {
      console.log('💉 Inserindo valores no banco...');

      // Limpar valores antigos primeiro (para evitar duplicatas)
      const fieldIds = [...new Set(valuesToInsert.map(v => v.field_id))];
      console.log(`🗑️ Limpando valores antigos de ${fieldIds.length} campos...`);
      
      // Deletar em batches de 500 para evitar SQL muito grande
      const batchSize = 500;
      for (let i = 0; i < fieldIds.length; i += batchSize) {
        const batch = fieldIds.slice(i, i + batchSize);
        const ids = batch.map(id => `'${id}'`).join(',');
        await db.execute(sql.raw(
          `DELETE FROM manual_field_values WHERE field_id IN (${ids})`
        ));
      }

      // Inserir novos valores em batches
      console.log(`➕ Inserindo ${valuesToInsert.length} novos valores...`);
      
      for (let i = 0; i < valuesToInsert.length; i += batchSize) {
        const batch = valuesToInsert.slice(i, i + batchSize);
        
        // Construir SQL de inserção em batch
        const values = batch.map(v => `('${v.field_id}', '${v.value}', 'MONEY')`).join(',');
        
        await db.execute(sql.raw(`
          INSERT INTO manual_field_values (field_id, value, value_type)
          VALUES ${values}
        `));

        console.log(`  ✓ ${Math.min(i + batchSize, valuesToInsert.length)}/${valuesToInsert.length}`);
      }

      console.log('✅ Inserção completa!');
    }

    // 5. Resumo final
    console.log('\n📊 RESUMO DA IMPORTAÇÃO:');
    console.log(`Total de linhas: ${stats.totalRows}`);
    console.log(`Total de valores: ${stats.totalValues}`);
    console.log('\nPor aba:');
    Object.entries(stats.tabStats).forEach(([tab, { rows, values }]) => {
      console.log(`  ${tab}: ${rows} linhas, ${values} valores`);
    });

    if (stats.errors.length > 0) {
      console.log(`\n⚠️ Erros (${stats.errors.length}):`);
      stats.errors.slice(0, 10).forEach(err => console.log(`  - ${err}`));
      if (stats.errors.length > 10) {
        console.log(`  ... e mais ${stats.errors.length - 10} erros`);
      }
    }

    return stats;

  } catch (error) {
    console.error('❌ Erro durante importação:', error);
    throw error;
  }
}

// Executar se chamado diretamente
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  const excelPath = process.argv[2] || 'attached_assets/template-dados-financeiros_1763992193030.xlsx';
  const branchId = process.argv[3] || 'b70f1afe-a999-4a43-8d06-e3626ec3f598';

  importFullExcel(excelPath, branchId)
    .then(stats => {
      console.log('\n🎉 Importação concluída com sucesso!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Falha na importação:', error);
      process.exit(1);
    });
}
