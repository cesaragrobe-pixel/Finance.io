import * as fs from 'fs';
import * as XLSX from 'xlsx';

const buffer = fs.readFileSync('attached_assets/template-dados-financeiros_1763992193030.xlsx');
const workbook = XLSX.read(buffer, { type: 'buffer' });

console.log('🔍 DEBUG LEITURA DO EXCEL\n');

for (const sheetName of workbook.SheetNames) {
  const sheet = workbook.Sheets[sheetName];
  
  // Método 1: sheet_to_json
  const dataJson = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
  
  // Método 2: Pega todas as células
  const allCells = Object.keys(sheet).filter(k => !k.startsWith('!'));
  
  let nonEmptyValues = 0;
  for (const row of dataJson) {
    for (const cell of row) {
      if (cell !== undefined && cell !== null && cell !== '') {
        nonEmptyValues++;
      }
    }
  }

  console.log(`📋 ${sheetName}:`);
  console.log(`   Linhas: ${dataJson.length}`);
  console.log(`   Células totais: ${allCells.length}`);
  console.log(`   Valores não-vazios: ${nonEmptyValues}`);
  
  // Debug primeiras linhas
  console.log(`   Primeiras 3 linhas:`);
  for (let i = 0; i < Math.min(3, dataJson.length); i++) {
    const row = dataJson[i];
    console.log(`     L${i}: ${row.slice(0, 5).join(' | ')}`);
  }
  console.log('');
}

// Total
let grandTotal = 0;
for (const sheetName of workbook.SheetNames) {
  const sheet = workbook.Sheets[sheetName];
  const dataJson = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
  for (const row of dataJson) {
    for (const cell of row) {
      if (cell !== undefined && cell !== null && cell !== '') {
        grandTotal++;
      }
    }
  }
}

console.log(`\n✅ TOTAL DE VALORES: ${grandTotal}`);
