import * as fs from 'fs';
import * as path from 'path';

console.log('='.repeat(70));
console.log('INVENTÁRIO COMPARATIVO: Backup vs CSVs');
console.log('='.repeat(70));

// ======================================================
// STEP 1: Read all oldKeys from CSVs (authoritative source)
// ======================================================

const CSV_FILES: Record<string, string> = {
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

const officialFields: Set<string> = new Set();
const oldKeyToTab: Record<string, string> = {};

for (const [csvFile, tabName] of Object.entries(CSV_FILES)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  for (const line of lines) {
    if (!line.trim()) continue;
    const [oldKey] = line.split(';');
    if (oldKey?.trim()) {
      officialFields.add(oldKey.trim());
      oldKeyToTab[oldKey.trim()] = tabName;
    }
  }
}

console.log(`\n✅ OFICIAIS (CSVs): ${officialFields.size} campos`);

// ======================================================
// STEP 2: Parse backup file
// ======================================================

const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');
const arrayMatch = backupContent.match(/export const SEMANTIC_KEYS_MIGRATION.*?=\s*\[([\s\S]*)\];/);

if (!arrayMatch) {
  console.error('❌ Erro ao parsear backup');
  process.exit(1);
}

const arrayContent = arrayMatch[1];
const objectRegex = /\{([^}]+)\}/g;
const backupFields: any[] = [];
let match;

while ((match = objectRegex.exec(arrayContent)) !== null) {
  const objContent = match[1];
  const obj: any = {};
  
  const propRegex = /(\w+):\s*'([^']*)'/g;
  let propMatch;
  while ((propMatch = propRegex.exec(objContent)) !== null) {
    obj[propMatch[1]] = propMatch[2];
  }
  
  const orderMatch = objContent.match(/displayOrder:\s*(\d+)/);
  if (orderMatch) {
    obj.displayOrder = parseInt(orderMatch[1]);
  }
  
  if (obj.oldKey) {
    backupFields.push(obj);
  }
}

console.log(`✅ BACKUP: ${backupFields.length} campos\n`);

// ======================================================
// STEP 3: Classify fields
// ======================================================

const official: any[] = [];
const legacy: any[] = [];

for (const field of backupFields) {
  if (officialFields.has(field.oldKey)) {
    official.push({
      ...field,
      correctTab: oldKeyToTab[field.oldKey]
    });
  } else {
    legacy.push(field);
  }
}

console.log('='.repeat(70));
console.log(`📊 RESULTADO DA CLASSIFICAÇÃO:`);
console.log('='.repeat(70));
console.log(`✅ Campos OFICIAIS (nos CSVs): ${official.length}`);
console.log(`⚠️  Campos LEGADOS (só no backup): ${legacy.length}`);
console.log(`📦 Total no backup: ${backupFields.length}`);
console.log(`🎯 Total esperado: 112\n`);

// ======================================================
// STEP 4: Show legacy fields
// ======================================================

if (legacy.length > 0) {
  console.log('='.repeat(70));
  console.log(`⚠️  CAMPOS LEGADOS (${legacy.length}) - NÃO ESTÃO NOS CSVs:`);
  console.log('='.repeat(70));
  
  const byType: Record<string, any[]> = {};
  for (const field of legacy) {
    if (!byType[field.fieldType]) byType[field.fieldType] = [];
    byType[field.fieldType].push(field);
  }
  
  for (const [type, fields] of Object.entries(byType)) {
    console.log(`\n${type} (${fields.length}):`);
    for (const field of fields) {
      console.log(`  - ${field.oldKey} → ${field.newKey} (${field.label})`);
    }
  }
}

// ======================================================
// STEP 5: Verify official fields have generic keys
// ======================================================

console.log('\n' + '='.repeat(70));
console.log(`✅ VERIFICAÇÃO DOS 112 CAMPOS OFICIAIS:`);
console.log('='.repeat(70));

const moneyFields = official.filter(f => f.fieldType === 'MONEY');
const calculatedFields = official.filter(f => f.fieldType === 'CALCULATED');
const compositeFields = official.filter(f => f.fieldType === 'COMPOSITE');

console.log(`\nPor tipo:`);
console.log(`  MONEY: ${moneyFields.length}`);
console.log(`  CALCULATED: ${calculatedFields.length}`);
console.log(`  COMPOSITE: ${compositeFields.length}`);

// Verificar se todos têm newKey genérico
const nonGenericKeys = official.filter(f => {
  const key = f.newKey || '';
  // Chaves genéricas seguem padrões como: produto_1, categoria_produto_1, etc.
  return !key.match(/^(produto|categoria_produto|deducao_receita|grupo_receitas|custo|despesa|categoria_despesa|estoque|categoria_estoque|imobilizado|categoria_imobilizado|caixa|banco|receber|pagar|recebimento|pagamento|categoria_recebimento|categoria_pagamento|total)_\d+$/) && 
         !key.match(/^(grupo_receitas|total_custos|total_despesas|total_estoque|total_imobilizado|total_caixa_bancos|total_contas_receber|total_contas_pagar|total_recebimentos|total_pagamentos)_\d+$/);
});

if (nonGenericKeys.length > 0) {
  console.log(`\n⚠️  Campos com newKeys não-genéricas (${nonGenericKeys.length}):`);
  for (const field of nonGenericKeys.slice(0, 10)) {
    console.log(`  - ${field.oldKey} → ${field.newKey}`);
  }
  if (nonGenericKeys.length > 10) {
    console.log(`  ... e mais ${nonGenericKeys.length - 10}`);
  }
}

// ======================================================
// STEP 6: Save inventory report
// ======================================================

const report = {
  summary: {
    total_in_backup: backupFields.length,
    official_fields: official.length,
    legacy_fields: legacy.length,
    expected: 112
  },
  official: {
    money: moneyFields.length,
    calculated: calculatedFields.length,
    composite: compositeFields.length
  },
  legacy_by_type: Object.fromEntries(
    Object.entries(byType).map(([type, fields]) => [type, fields.length])
  ),
  decision: official.length === 112 ? 'PROCEED_WITH_112' : 'NEEDS_REVIEW'
};

fs.writeFileSync('inventory-report.json', JSON.stringify(report, null, 2));

console.log('\n' + '='.repeat(70));
console.log(`📋 DECISÃO:`);
console.log('='.repeat(70));

if (official.length === 112) {
  console.log(`✅ PROCEDER com os 112 campos oficiais`);
  console.log(`   - Usar CSVs como fonte de verdade para estrutura das abas`);
  console.log(`   - Usar backup como fonte de verdade para newKeys genéricas`);
  console.log(`   - Ignorar ${legacy.length} campos legados`);
  console.log(`\n📄 Relatório salvo em: inventory-report.json`);
} else {
  console.log(`⚠️  REVISÃO NECESSÁRIA: ${official.length} != 112`);
  process.exit(1);
}
