import XLSX from 'xlsx';
import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping.ts';

// Criar workbook
const wb = XLSX.utils.book_new();

// Gerar colunas de meses (Jan/2022 até Nov/2025 = 46 meses)
const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const monthColumns = [];
for (let year = 2022; year <= 2025; year++) {
  const endMonth = year === 2025 ? 10 : 11; // Nov/2025 é o último
  for (let month = 0; month <= endMonth; month++) {
    monthColumns.push(`${months[month]}/${year}`);
  }
}

// Preparar dados
const data = [
  // Cabeçalho
  ['Semantic Key', 'Nome do Campo (PREENCHER)', 'Aba', 'Tipo', ...monthColumns],
  
  // Campos MONEY apenas (excluir CALCULATED e COMPOSITE)
  ...SEMANTIC_KEYS_MIGRATION
    .filter(field => field.fieldType === 'MONEY')
    .map(field => [
      field.semanticKey || field.newKey,
      field.label,
      field.tab,
      field.fieldType,
      ...monthColumns.map(() => 0) // Valores zerados para o usuário preencher
    ])
];

// Criar planilha
const ws = XLSX.utils.aoa_to_sheet(data);

// Ajustar largura das colunas
const colWidths = [
  { wch: 25 }, // Semantic Key
  { wch: 35 }, // Nome do Campo
  { wch: 25 }, // Aba
  { wch: 12 }, // Tipo
  ...monthColumns.map(() => ({ wch: 12 })) // Colunas de meses
];
ws['!cols'] = colWidths;

// Adicionar à planilha
XLSX.utils.book_append_sheet(wb, ws, 'Dados Financeiros');

// Salvar arquivo
XLSX.writeFile(wb, 'template-dados-financeiros.xlsx');

console.log('✅ Arquivo Excel criado: template-dados-financeiros.xlsx');
console.log(`📊 Total de campos MONEY: ${SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'MONEY').length}`);
console.log(`📅 Períodos: ${monthColumns.length} meses (Jan/2022 - Nov/2025)`);
