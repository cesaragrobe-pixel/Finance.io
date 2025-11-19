import XLSX from 'xlsx';
import * as fs from 'fs';

// Ler dados consolidados
const allFields = JSON.parse(fs.readFileSync('csv-structure-consolidated.json', 'utf-8'));

// Gerar colunas de meses (Jan/2022 até Nov/2025 = 47 meses)
const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const monthColumns: string[] = [];
for (let year = 2022; year <= 2025; year++) {
  const endMonth = year === 2025 ? 10 : 11; // Nov/2025 é o último
  for (let month = 0; month <= endMonth; month++) {
    monthColumns.push(`${months[month]}/${year}`);
  }
}

// ===== ARQUIVO 1: template-dados-financeiros.xlsx =====
const wb1 = XLSX.utils.book_new();

// Filtrar apenas campos MONEY
const moneyFields = allFields.filter((f: any) => f.fieldType === 'MONEY');

const templateData = [
  ['Semantic Key', 'Nome do Campo', 'Aba', 'Tipo', ...monthColumns],
  ...moneyFields.map((field: any) => [
    field.semanticKey,
    field.label,
    field.tab,
    field.fieldType,
    ...monthColumns.map(() => 0) // Valores zerados
  ])
];

const wsTemplate = XLSX.utils.aoa_to_sheet(templateData);
wsTemplate['!cols'] = [
  { wch: 30 }, // Semantic Key
  { wch: 40 }, // Nome do Campo
  { wch: 20 }, // Aba
  { wch: 12 }, // Tipo
  ...monthColumns.map(() => ({ wch: 12 }))
];

XLSX.utils.book_append_sheet(wb1, wsTemplate, 'Dados Financeiros');
XLSX.writeFile(wb1, 'template-dados-financeiros.xlsx');

console.log('✅ Criado: template-dados-financeiros.xlsx');
console.log(`   ${moneyFields.length} campos MONEY × ${monthColumns.length} meses`);

// ===== ARQUIVO 2: semantic-keys-referencia.xlsx =====
const wb2 = XLSX.utils.book_new();

// Planilha 1: Todos os campos
const allData = [
  ['Semantic Key', 'Nome', 'Tipo', 'Aba', 'Pai', 'Observação'],
  ...allFields.map((f: any) => [
    f.semanticKey,
    f.label,
    f.fieldType,
    f.tab,
    f.parentSemanticKey || '',
    f.fieldType === 'CALCULATED' ? 'Soma automática dos filhos - NÃO armazena dados' :
    f.fieldType === 'COMPOSITE' ? 'Agrupador - NÃO armazena dados' :
    'Armazena valor - usar nos mapeamentos'
  ])
];

const wsAll = XLSX.utils.aoa_to_sheet(allData);
wsAll['!cols'] = [
  { wch: 30 },
  { wch: 40 },
  { wch: 12 },
  { wch: 20 },
  { wch: 30 },
  { wch: 50 }
];
XLSX.utils.book_append_sheet(wb2, wsAll, 'Todos os Campos');

// Planilha 2: Somente MONEY (para mapeamentos)
const moneyData = [
  ['Semantic Key', 'Nome', 'Aba', 'Pai'],
  ...moneyFields.map((f: any) => [
    f.semanticKey,
    f.label,
    f.tab,
    f.parentSemanticKey || ''
  ])
];

const wsMoney = XLSX.utils.aoa_to_sheet(moneyData);
wsMoney['!cols'] = [
  { wch: 30 },
  { wch: 40 },
  { wch: 20 },
  { wch: 30 }
];
XLSX.utils.book_append_sheet(wb2, wsMoney, 'Campos MONEY (Mapeamentos)');

XLSX.writeFile(wb2, 'semantic-keys-referencia.xlsx');

console.log('✅ Criado: semantic-keys-referencia.xlsx');
console.log(`   Total: ${allFields.length} campos (${moneyFields.length} MONEY para mapeamentos)`);
console.log('\n📋 RESUMO DAS 10 ABAS:');
const tabNames = ['RECEITAS', 'CUSTOS_VARIAVEIS', 'DESPESAS', 'ESTOQUES', 'IMOBILIZADO', 'CAIXA_BANCOS', 'CONTAS_RECEBER', 'CONTAS_PAGAR', 'RECEBIMENTOS', 'PAGAMENTOS'];
tabNames.forEach((tab, i) => {
  const count = allFields.filter((f: any) => f.tab === tab).length;
  console.log(`   ${i+1}. ${tab}: ${count} campos`);
});
