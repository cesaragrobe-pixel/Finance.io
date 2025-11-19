import * as fs from 'fs';
import * as path from 'path';

interface CsvField {
  semanticKey: string;
  label: string;
  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';
  parentSemanticKey: string;
  displayOrder: number;
  tab: string;
}

// Mapeamento de arquivos CSV para nomes de abas
const CSV_TO_TAB_NAME: Record<string, string> = {
  '01_VENDAS.csv': 'RECEITAS',
  '02_CUSTOS_SERVICOS.csv': 'CUSTOS_VARIAVEIS',
  '03_DESPESAS_OPERACIONAIS.csv': 'DESPESAS',
  '04_ATIVO_PASSIVO_ESTOQUES.csv': 'ESTOQUES',
  '05_ATIVO_PASSIVO_IMOBILIZADO.csv': 'IMOBILIZADO',
  '06_ATIVO_PASSIVO_CAIXA_BANCOS.csv': 'CAIXA_BANCOS',
  '07_ATIVO_PASSIVO_CONTAS_RECEBER.csv': 'CONTAS_RECEBER',
  '08_ATIVO_PASSIVO_CONTAS_PAGAR.csv': 'CONTAS_PAGAR',
  '09_RECEBIMENTOS.csv': 'RECEBIMENTOS',
  '10_PAGAMENTOS.csv': 'PAGAMENTOS'
};

function parseCsv(filePath: string, tabName: string): CsvField[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  const fields: CsvField[] = [];
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',');
    if (parts.length >= 4) {
      fields.push({
        semanticKey: parts[0],
        label: parts[1],
        fieldType: parts[2] as 'MONEY' | 'CALCULATED' | 'COMPOSITE',
        parentSemanticKey: parts[3] || '',
        displayOrder: parseInt(parts[4] || '0', 10),
        tab: tabName
      });
    }
  }
  
  return fields;
}

const estruturaDir = 'estrutura_10_abas';
const allFields: CsvField[] = [];

// Processar todos os CSVs
for (const [csvFile, tabName] of Object.entries(CSV_TO_TAB_NAME)) {
  const filePath = path.join(estruturaDir, csvFile);
  if (fs.existsSync(filePath)) {
    const fields = parseCsv(filePath, tabName);
    allFields.push(...fields);
    console.log(`✅ ${tabName}: ${fields.length} campos`);
  }
}

// Estatísticas
const moneyFields = allFields.filter(f => f.fieldType === 'MONEY');
const calculatedFields = allFields.filter(f => f.fieldType === 'CALCULATED');
const compositeFields = allFields.filter(f => f.fieldType === 'COMPOSITE');

console.log(`\n📊 TOTAIS:`);
console.log(`   MONEY: ${moneyFields.length}`);
console.log(`   CALCULATED: ${calculatedFields.length}`);
console.log(`   COMPOSITE: ${compositeFields.length}`);
console.log(`   TOTAL: ${allFields.length}`);

// Salvar JSON consolidado
fs.writeFileSync('csv-structure-consolidated.json', JSON.stringify(allFields, null, 2));
console.log(`\n✅ Arquivo salvo: csv-structure-consolidated.json`);
