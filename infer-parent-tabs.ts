import * as fs from 'fs';

// Ler arquivo atual
const content = fs.readFileSync('server/semantic-keys-mapping.ts', 'utf-8');

// Extrair objetos
const objectsMatch = content.match(/export const SEMANTIC_KEYS_MIGRATION.*?=\s*\[([\s\S]*)\];/);
if (!objectsMatch) {
  console.error('Erro ao parsear arquivo');
  process.exit(1);
}

const arrayContent = objectsMatch[1];
const objectRegex = /\{([^}]+)\}/g;
const objects: any[] = [];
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
  
  objects.push(obj);
}

console.log(`✅ Parsed ${objects.length} objects`);

// Criar mapeamento oldKey → objeto
const oldKeyToObj: Record<string, any> = {};
for (const obj of objects) {
  oldKeyToObj[obj.oldKey] = obj;
}

// Para cada campo ATIVO_PASSIVO, inferir aba baseado nos filhos
let fixed = 0;

for (const obj of objects) {
  if (obj.tab === 'ATIVO_PASSIVO') {
    // Encontrar filhos (campos que têm este como parent)
    const children = objects.filter(o => o.parentOldKey === obj.oldKey);
    
    if (children.length > 0) {
      // Usar aba do primeiro filho que NÃO é ATIVO_PASSIVO
      const childWithTab = children.find(c => c.tab !== 'ATIVO_PASSIVO');
      if (childWithTab) {
        obj.tab = childWithTab.tab;
        fixed++;
        console.log(`   ${obj.oldKey} → ${obj.tab} (baseado no filho ${childWithTab.oldKey})`);
      }
    }
  }
}

console.log(`\n✅ Inferidos ${fixed} campos baseado nos filhos`);

// Verificar restantes
const remaining = objects.filter(o => o.tab === 'ATIVO_PASSIVO');
console.log(`⚠️  Ainda restam ${remaining.length} campos como ATIVO_PASSIVO`);

if (remaining.length > 0 && remaining.length <= 10) {
  console.log('   Campos restantes:');
  for (const obj of remaining) {
    console.log(`      - ${obj.oldKey} (${obj.fieldType})`);
  }
}

// Gerar novo arquivo
const outputLines: string[] = [];
outputLines.push(`/**`);
outputLines.push(` * SEMANTIC KEYS MIGRATION - FASE 2`);
outputLines.push(` * `);
outputLines.push(` * Chaves genéricas (produto_1, produto_2, etc.) + Abas corretas`);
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
for (const obj of objects) {
  if (!byTab[obj.tab]) byTab[obj.tab] = [];
  byTab[obj.tab].push(obj);
}

// Sort tabs
const sortedTabs = Object.keys(byTab).sort();

for (const tab of sortedTabs) {
  const fields = byTab[tab];
  fields.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0));
  
  outputLines.push(`  // ${tab} (${fields.length} campos)`);
  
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

fs.writeFileSync('server/semantic-keys-mapping.ts', outputLines.join('\n'));

console.log('\n✅ Arquivo regenerado com inferências!');
