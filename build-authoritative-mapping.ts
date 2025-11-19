import * as fs from 'fs';
import * as path from 'path';

// ======================================================
// STEP 1: Define correct CSV → Tab mapping
// ======================================================
const CSV_TO_TAB_MAPPING: Record<string, string> = {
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

const APPROVED_TABS = new Set(Object.values(CSV_TO_TAB_MAPPING));

console.log('✅ STEP 1: Defined 10 approved tabs:', Array.from(APPROVED_TABS).sort());

// ======================================================
// STEP 2: Build oldKey → correct tab mapping from CSVs
// ======================================================
const oldKeyToTab: Record<string, string> = {};

for (const [csvFile, tabName] of Object.entries(CSV_TO_TAB_MAPPING)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  
  if (!fs.existsSync(csvPath)) {
    console.error(`❌ ERROR: CSV file not found: ${csvPath}`);
    process.exit(1);
  }
  
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split('\n');
  
  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(';');
    const oldKey = parts[0]?.trim();
    
    if (oldKey) {
      if (oldKeyToTab[oldKey] && oldKeyToTab[oldKey] !== tabName) {
        console.error(`❌ ERROR: Duplicate oldKey found: ${oldKey}`);
        console.error(`   Previous tab: ${oldKeyToTab[oldKey]}, Current tab: ${tabName}`);
        process.exit(1);
      }
      oldKeyToTab[oldKey] = tabName;
    }
  }
}

console.log(`✅ STEP 2: Mapped ${Object.keys(oldKeyToTab).length} oldKeys to tabs`);

// ======================================================
// STEP 3: Parse backup file (has generic newKeys)
// ======================================================
const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');

// Extract the array content
const arrayMatch = backupContent.match(/export const SEMANTIC_KEYS_MIGRATION.*?=\s*\[([\s\S]*)\];/);
if (!arrayMatch) {
  console.error('❌ ERROR: Could not parse SEMANTIC_KEYS_MIGRATION array from backup');
  process.exit(1);
}

const arrayContent = arrayMatch[1];

// Parse objects (simple regex-based parsing)
const objectRegex = /\{([^}]+)\}/g;
const objects: any[] = [];
let match;

while ((match = objectRegex.exec(arrayContent)) !== null) {
  const objContent = match[1];
  const obj: any = {};
  
  // Extract properties
  const propRegex = /(\w+):\s*'([^']*)'/g;
  let propMatch;
  while ((propMatch = propRegex.exec(objContent)) !== null) {
    obj[propMatch[1]] = propMatch[2];
  }
  
  // Extract numeric displayOrder
  const orderMatch = objContent.match(/displayOrder:\s*(\d+)/);
  if (orderMatch) {
    obj.displayOrder = parseInt(orderMatch[1]);
  }
  
  objects.push(obj);
}

console.log(`✅ STEP 3: Parsed ${objects.length} objects from backup`);

// ======================================================
// STEP 4: Enrich with correct tab names
// ======================================================
const enrichedObjects = objects.map(obj => {
  const oldKey = obj.oldKey;
  
  if (!oldKey) {
    console.error('❌ ERROR: Object missing oldKey:', obj);
    process.exit(1);
  }
  
  const correctTab = oldKeyToTab[oldKey];
  
  if (!correctTab) {
    console.error(`❌ ERROR: No tab mapping found for oldKey: ${oldKey}`);
    process.exit(1);
  }
  
  if (!APPROVED_TABS.has(correctTab)) {
    console.error(`❌ ERROR: Invalid tab name: ${correctTab} for oldKey: ${oldKey}`);
    process.exit(1);
  }
  
  return {
    ...obj,
    tab: correctTab
  };
});

console.log(`✅ STEP 4: Enriched all objects with correct tab names`);

// ======================================================
// STEP 5: Validate
// ======================================================

// Check total count
if (enrichedObjects.length !== 112) {
  console.error(`❌ ERROR: Expected 112 fields, got ${enrichedObjects.length}`);
  process.exit(1);
}

// Check tab distribution
const tabCounts: Record<string, number> = {};
for (const obj of enrichedObjects) {
  tabCounts[obj.tab] = (tabCounts[obj.tab] || 0) + 1;
}

console.log('✅ STEP 5: Validation passed!');
console.log('   Total fields: 112');
console.log('   Tab distribution:');
for (const tab of Array.from(APPROVED_TABS).sort()) {
  console.log(`      ${tab}: ${tabCounts[tab] || 0} fields`);
}

// Check for duplicate newKeys
const newKeys = new Set();
for (const obj of enrichedObjects) {
  if (newKeys.has(obj.newKey)) {
    console.error(`❌ ERROR: Duplicate newKey: ${obj.newKey}`);
    process.exit(1);
  }
  newKeys.add(obj.newKey);
}

console.log(`   Unique newKeys: ${newKeys.size}`);

// ======================================================
// STEP 6: Generate output file
// ======================================================

const outputLines: string[] = [];

outputLines.push(`/**`);
outputLines.push(` * FASE 2 - MAPEAMENTO AUTORITATIVO`);
outputLines.push(` * `);
outputLines.push(` * Este arquivo combina:`);
outputLines.push(` * - Semantic keys GENÉRICAS (produto_1, produto_2, etc.) da Fase 2`);
outputLines.push(` * - Nomes CORRETOS das 10 abas (RECEITAS, CUSTOS_VARIAVEIS, etc.)`);
outputLines.push(` * `);
outputLines.push(` * FONTE: Gerado automaticamente por build-authoritative-mapping.ts`);
outputLines.push(` * NÃO EDITAR MANUALMENTE - Regenerar usando o script`);
outputLines.push(` */`);
outputLines.push(``);
outputLines.push(`export interface SemanticKeyMapping {`);
outputLines.push(`  oldKey: string;`);
outputLines.push(`  newKey: string;`);
outputLines.push(`  label: string;`);
outputLines.push(`  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';`);
outputLines.push(`  tab: string;`);
outputLines.push(`  parentOldKey?: string;`);
outputLines.push(`  parentNewKey?: string;`);
outputLines.push(`  displayOrder: number;`);
outputLines.push(`}`);
outputLines.push(``);
outputLines.push(`export const SEMANTIC_KEYS_MIGRATION: SemanticKeyMapping[] = [`);

// Group by tab
const byTab: Record<string, any[]> = {};
for (const obj of enrichedObjects) {
  if (!byTab[obj.tab]) byTab[obj.tab] = [];
  byTab[obj.tab].push(obj);
}

// Sort tabs
const sortedTabs = Array.from(APPROVED_TABS).sort();

for (const tab of sortedTabs) {
  const fields = byTab[tab] || [];
  if (fields.length === 0) continue;
  
  outputLines.push(`  // ==========================================`);
  outputLines.push(`  // ${tab} (${fields.length} campos)`);
  outputLines.push(`  // ==========================================`);
  
  // Sort by displayOrder
  fields.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  
  for (const field of fields) {
    outputLines.push(`  {`);
    outputLines.push(`    oldKey: '${field.oldKey}',`);
    outputLines.push(`    newKey: '${field.newKey}',`);
    outputLines.push(`    label: '${field.label}',`);
    outputLines.push(`    fieldType: '${field.fieldType}',`);
    outputLines.push(`    tab: '${field.tab}',`);
    if (field.parentOldKey) {
      outputLines.push(`    parentOldKey: '${field.parentOldKey}',`);
    }
    if (field.parentNewKey) {
      outputLines.push(`    parentNewKey: '${field.parentNewKey}',`);
    }
    outputLines.push(`    displayOrder: ${field.displayOrder || 0}`);
    outputLines.push(`  },`);
  }
}

outputLines.push(`];`);
outputLines.push(``);

const finalContent = outputLines.join('\n');

// Write output
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

console.log('\n✅ SUCCESS: Authoritative semantic-keys-mapping.ts created!');
console.log('   ✓ 112 fields');
console.log('   ✓ 10 correct tabs (RECEITAS, CUSTOS_VARIAVEIS, DESPESAS, etc.)');
console.log('   ✓ Generic semantic keys preserved (produto_1, produto_2, etc.)');
console.log('   ✓ No duplicates');
console.log('\n🔒 This file is now the SINGLE SOURCE OF TRUTH for all Excel generation');
