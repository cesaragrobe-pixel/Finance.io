import * as fs from 'fs';
import * as path from 'path';

console.log('🔨 CONSTRUINDO MAPEAMENTO AUTORITATIVO DOS CSVs\n');

// CSV → Tab mapping
const CSV_TO_TAB: Record<string, string> = {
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

// Ler backup para obter o MAPEAMENTO oldKey → newKey (genérico)
const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');
const arrayMatch = backupContent.match(/export const SEMANTIC_KEYS_MIGRATION.*?=\s*\[([\s\S]*)\];/);

const oldKeyToNewKey: Record<string, any> = {};

if (arrayMatch) {
  const arrayContent = arrayMatch[1];
  const objectRegex = /\{([^}]+)\}/g;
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
      oldKeyToNewKey[obj.oldKey] = obj;
    }
  }
}

console.log(`✅ Backup: ${Object.keys(oldKeyToNewKey).length} mapeamentos oldKey→newKey`);

// Ler CSVs e construir mapeamento limpo
interface FieldMapping {
  oldKey: string;
  newKey: string;
  label: string;
  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';
  tab: string;
  parentOldKey?: string;
  parentNewKey?: string;
  displayOrder: number;
}

const allFields: FieldMapping[] = [];
let globalOrder = 0;

for (const [csvFile, tabName] of Object.entries(CSV_TO_TAB)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split('\n');
  
  // Header: semantic_key,label,field_type,parent_semantic_key,display_order
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(';');
    const oldKey = parts[0]?.trim();
    const label = parts[1]?.trim();
    const fieldType = parts[2]?.trim() as 'MONEY' | 'CALCULATED' | 'COMPOSITE';
    const parentOldKey = parts[3]?.trim() || undefined;
    
    if (!oldKey || !label || !fieldType) continue;
    
    // Buscar newKey genérica no backup
    const backupField = oldKeyToNewKey[oldKey];
    
    if (!backupField) {
      console.warn(`⚠️  Campo ${oldKey} não encontrado no backup - usando oldKey como newKey`);
    }
    
    const newKey = backupField?.newKey || oldKey;
    const parentNewKey = parentOldKey && oldKeyToNewKey[parentOldKey]?.newKey;
    
    allFields.push({
      oldKey,
      newKey,
      label,
      fieldType,
      tab: tabName,
      parentOldKey,
      parentNewKey,
      displayOrder: globalOrder++
    });
  }
}

console.log(`✅ CSVs: ${allFields.length} campos processados\n`);

// Estatísticas
const byType = {
  MONEY: allFields.filter(f => f.fieldType === 'MONEY').length,
  CALCULATED: allFields.filter(f => f.fieldType === 'CALCULATED').length,
  COMPOSITE: allFields.filter(f => f.fieldType === 'COMPOSITE').length
};

console.log('📊 ESTATÍSTICAS:');
console.log(`   Total: ${allFields.length}`);
console.log(`   MONEY: ${byType.MONEY}`);
console.log(`   CALCULATED: ${byType.CALCULATED}`);
console.log(`   COMPOSITE: ${byType.COMPOSITE}\n`);

// Gerar arquivo
const outputLines: string[] = [];

outputLines.push(`/**`);
outputLines.push(` * SEMANTIC KEYS MAPPING - FONTE AUTORITATIVA`);
outputLines.push(` * `);
outputLines.push(` * Gerado dos CSVs em estrutura_10_abas/ com semantic keys genéricas`);
outputLines.push(` * Total: ${allFields.length} campos`);
outputLines.push(` * `);
outputLines.push(` * NÃO EDITAR MANUALMENTE - Regenerar usando build-clean-mapping-from-csvs.ts`);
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
const byTab: Record<string, FieldMapping[]> = {};
for (const field of allFields) {
  if (!byTab[field.tab]) byTab[field.tab] = [];
  byTab[field.tab].push(field);
}

const sortedTabs = Object.keys(byTab).sort();

for (const tab of sortedTabs) {
  const fields = byTab[tab];
  
  outputLines.push(`  // ==========================================`);
  outputLines.push(`  // ${tab} (${fields.length} campos)`);
  outputLines.push(`  // ==========================================`);
  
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
    outputLines.push(`    displayOrder: ${field.displayOrder}`);
    outputLines.push(`  },`);
  }
}

outputLines.push(`];`);
outputLines.push(``);

const finalContent = outputLines.join('\n');
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

console.log('✅ SUCESSO: semantic-keys-mapping.ts criado!');
console.log(`   - ${allFields.length} campos`);
console.log(`   - ${sortedTabs.length} abas`);
console.log(`   - Semantic keys GENÉRICAS preservadas`);
console.log(`   - Tab names CORRETOS\n`);

// Validação final
const tabCounts: Record<string, number> = {};
for (const field of allFields) {
  tabCounts[field.tab] = (tabCounts[field.tab] || 0) + 1;
}

console.log('📋 DISTRIBUIÇÃO POR ABA:');
for (const [tab, count] of Object.entries(tabCounts).sort()) {
  console.log(`   ${tab}: ${count} campos`);
}
