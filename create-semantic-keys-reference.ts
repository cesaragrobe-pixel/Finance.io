import XLSX from 'xlsx';
import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping.ts';

// Criar workbook
const wb = XLSX.utils.book_new();

// ===== PLANILHA 1: Todos os Semantic Keys (Referência) =====
const allKeysData = [
  ['Semantic Key', 'Nome', 'Tipo', 'Aba', 'Pai', 'Observação'],
  ...SEMANTIC_KEYS_MIGRATION.map(f => [
    f.newKey || f.semanticKey,
    f.label,
    f.fieldType,
    f.tab,
    f.parentNewKey || '',
    f.fieldType === 'CALCULATED' ? 'Soma automática dos filhos - NÃO usar em mapeamentos diretos' :
    f.fieldType === 'COMPOSITE' ? 'Soma automática - NÃO usar em mapeamentos diretos' :
    'Valor armazenado - USAR em mapeamentos'
  ])
];

const wsAll = XLSX.utils.aoa_to_sheet(allKeysData);
wsAll['!cols'] = [
  { wch: 25 },
  { wch: 35 },
  { wch: 12 },
  { wch: 30 },
  { wch: 25 },
  { wch: 50 }
];
XLSX.utils.book_append_sheet(wb, wsAll, 'Todos os Campos');

// ===== PLANILHA 2: Somente MONEY (para mapeamentos) =====
const moneyFields = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'MONEY');
const moneyData = [
  ['Semantic Key', 'Nome', 'Aba', 'Pai'],
  ...moneyFields.map(f => [
    f.newKey || f.semanticKey,
    f.label,
    f.tab,
    f.parentNewKey || ''
  ])
];

const wsMoney = XLSX.utils.aoa_to_sheet(moneyData);
wsMoney['!cols'] = [
  { wch: 25 },
  { wch: 35 },
  { wch: 30 },
  { wch: 25 }
];
XLSX.utils.book_append_sheet(wb, wsMoney, 'Campos MONEY (Mapeamentos)');

// Salvar arquivo
XLSX.writeFile(wb, 'semantic-keys-referencia.xlsx');

console.log('✅ Arquivo criado: semantic-keys-referencia.xlsx\n');
console.log('📊 Estatísticas:');
console.log(`   Total: ${SEMANTIC_KEYS_MIGRATION.length} campos`);
console.log(`   MONEY: ${moneyFields.length} (use ESTES nos mapeamentos)`);
console.log(`   CALCULATED: ${SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'CALCULATED').length} (NÃO use diretamente)`);
console.log(`   COMPOSITE: ${SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'COMPOSITE').length} (NÃO use diretamente)`);
