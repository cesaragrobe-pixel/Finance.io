import * as XLSX from 'xlsx';
import { SEMANTIC_KEYS_MIGRATION, type SemanticKeyMapping } from './server/semantic-keys-mapping';

// Agrupar por aba
const fieldsByTab: Record<string, SemanticKeyMapping[]> = {};

for (const field of SEMANTIC_KEYS_MIGRATION) {
  if (!fieldsByTab[field.tab]) {
    fieldsByTab[field.tab] = [];
  }
  fieldsByTab[field.tab].push(field);
}

// Ordenar campos por displayOrder
for (const tab in fieldsByTab) {
  fieldsByTab[tab].sort((a, b) => a.displayOrder - b.displayOrder);
}

console.log(`✅ Processados campos de ${Object.keys(fieldsByTab).length} abas`);

// ==========================================
// 1. TEMPLATE DE DADOS FINANCEIROS
// ==========================================

const workbook = XLSX.utils.book_new();

// Gerar meses de Jan/2022 a Nov/2025
const startYear = 2022;
const startMonth = 0; // Janeiro
const endYear = 2025;
const endMonth = 10; // Novembro (0-indexed)

const months: string[] = [];
for (let year = startYear; year <= endYear; year++) {
  const lastMonth = year === endYear ? endMonth : 11;
  const firstMonth = year === startYear ? startMonth : 0;
  for (let month = firstMonth; month <= lastMonth; month++) {
    const monthName = new Date(year, month, 1).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
    months.push(monthName.replace('.', ''));
  }
}

console.log(`✅ Gerando planilha com ${months.length} meses`);

// Para cada aba, criar planilha
const tabOrder = [
  'RECEITAS',
  'CUSTOS_VARIAVEIS',
  'DESPESAS',
  'ESTOQUES',
  'IMOBILIZADO',
  'CAIXA_BANCOS',
  'CONTAS_RECEBER',
  'CONTAS_PAGAR',
  'RECEBIMENTOS',
  'PAGAMENTOS'
];

for (const tab of tabOrder) {
  const fields = fieldsByTab[tab] || [];
  
  // Filtrar apenas campos MONEY (que são armazenados no banco)
  const moneyFields = fields.filter(f => f.fieldType === 'MONEY');
  
  if (moneyFields.length === 0) {
    console.log(`⚠️  Aba ${tab}: sem campos MONEY`);
    continue;
  }
  
  // Criar dados da planilha
  const data: any[] = [];
  
  // Header
  const header = ['Semantic Key', 'Label', ...months];
  data.push(header);
  
  // Linhas de dados (vazias para preenchimento do usuário)
  for (const field of moneyFields) {
    const row = [field.newKey, field.label, ...months.map(() => '')];
    data.push(row);
  }
  
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  
  // Ajustar larguras das colunas
  const columnWidths = [
    { wch: 25 }, // Semantic Key
    { wch: 35 }, // Label
    ...months.map(() => ({ wch: 12 }))
  ];
  worksheet['!cols'] = columnWidths;
  
  XLSX.utils.book_append_sheet(workbook, worksheet, tab);
  console.log(`✅ Aba ${tab}: ${moneyFields.length} campos MONEY`);
}

XLSX.writeFile(workbook, 'template-dados-financeiros.xlsx');
console.log('\n✅ Arquivo template-dados-financeiros.xlsx criado!');

// ==========================================
// 2. REFERÊNCIA DE SEMANTIC KEYS
// ==========================================

const refWorkbook = XLSX.utils.book_new();

// Planilha 1: Todos os campos (112)
const allFieldsData: any[] = [
  ['Semantic Key', 'Label', 'Type', 'Tab', 'Parent Key']
];

for (const tab of tabOrder) {
  const fields = fieldsByTab[tab] || [];
  for (const field of fields) {
    allFieldsData.push([
      field.newKey,
      field.label,
      field.fieldType,
      field.tab,
      field.parentNewKey || ''
    ]);
  }
}

const allFieldsSheet = XLSX.utils.aoa_to_sheet(allFieldsData);
allFieldsSheet['!cols'] = [
  { wch: 25 },
  { wch: 35 },
  { wch: 12 },
  { wch: 20 },
  { wch: 25 }
];
XLSX.utils.book_append_sheet(refWorkbook, allFieldsSheet, 'Todos os Campos');

// Planilha 2: Somente campos MONEY (91)
const moneyFieldsData: any[] = [
  ['Semantic Key', 'Label', 'Tab', 'Parent Key']
];

for (const tab of tabOrder) {
  const fields = fieldsByTab[tab] || [];
  const moneyFields = fields.filter(f => f.fieldType === 'MONEY');
  for (const field of moneyFields) {
    moneyFieldsData.push([
      field.newKey,
      field.label,
      field.tab,
      field.parentNewKey || ''
    ]);
  }
}

const moneyFieldsSheet = XLSX.utils.aoa_to_sheet(moneyFieldsData);
moneyFieldsSheet['!cols'] = [
  { wch: 25 },
  { wch: 35 },
  { wch: 20 },
  { wch: 25 }
];
XLSX.utils.book_append_sheet(refWorkbook, moneyFieldsSheet, 'Somente MONEY');

XLSX.writeFile(refWorkbook, 'semantic-keys-referencia.xlsx');
console.log('✅ Arquivo semantic-keys-referencia.xlsx criado!');

// Estatísticas finais
const totalFields = SEMANTIC_KEYS_MIGRATION.length;
const moneyCount = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'MONEY').length;
const calculatedCount = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'CALCULATED').length;
const compositeCount = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'COMPOSITE').length;

console.log('\n📊 ESTATÍSTICAS:');
console.log(`   Total de campos: ${totalFields}`);
console.log(`   MONEY: ${moneyCount}`);
console.log(`   CALCULATED: ${calculatedCount}`);
console.log(`   COMPOSITE: ${compositeCount}`);
console.log('\n✅ CHAVES GENÉRICAS PRESERVADAS!');
console.log('   produto_1, produto_2, categoria_produto_1, etc.');
