import { SEMANTIC_KEYS_MIGRATION } from './server/semantic-keys-mapping.ts';

console.log('=== ANÁLISE DE SEMANTIC KEYS ===\n');

const moneyFields = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'MONEY');
const calculatedFields = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'CALCULATED');
const compositeFields = SEMANTIC_KEYS_MIGRATION.filter(f => f.fieldType === 'COMPOSITE');

console.log(`📊 Total de campos:`);
console.log(`   MONEY: ${moneyFields.length}`);
console.log(`   CALCULATED: ${calculatedFields.length}`);
console.log(`   COMPOSITE: ${compositeFields.length}`);
console.log(`   TOTAL: ${SEMANTIC_KEYS_MIGRATION.length}\n`);

console.log('🔍 Exemplos de campos CALCULATED:');
calculatedFields.slice(0, 5).forEach(f => {
  console.log(`   - ${f.newKey || f.semanticKey} (${f.label})`);
});

console.log('\n❓ QUESTÃO: Campos CALCULATED podem ser usados nos mapeamentos de relatórios?');
console.log('   Resposta: Vamos verificar no código...\n');
