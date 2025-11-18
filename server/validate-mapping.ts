import { SEMANTIC_KEYS_MIGRATION, MIGRATION_STATS } from './semantic-keys-mapping';

console.log('🔍 VALIDANDO MAPEAMENTO DE SEMANTIC KEYS\n');
console.log('==========================================');
console.log('ESTATÍSTICAS DO MAPEAMENTO');
console.log('==========================================\n');

console.log(`📊 Total de campos: ${MIGRATION_STATS.totalFields}`);
console.log(`💰 Campos MONEY: ${MIGRATION_STATS.moneyFields}`);
console.log(`🧮 Campos CALCULATED: ${MIGRATION_STATS.calculatedFields}`);
console.log(`📦 Campos COMPOSITE: ${MIGRATION_STATS.compositeFields}`);

console.log('\n📋 Campos por Aba:');
Object.entries(MIGRATION_STATS.byTab).forEach(([tab, count]) => {
  console.log(`   ${tab}: ${count} campos`);
});

console.log('\n==========================================');
console.log('VALIDAÇÕES');
console.log('==========================================\n');

// Validar duplicatas nas newKeys
const newKeys = SEMANTIC_KEYS_MIGRATION.map(m => m.newKey);
const duplicateNewKeys = newKeys.filter((key, index) => newKeys.indexOf(key) !== index);
if (duplicateNewKeys.length > 0) {
  console.error(`❌ ERRO: New keys duplicadas: ${duplicateNewKeys.join(', ')}`);
} else {
  console.log('✅ Nenhuma new key duplicada');
}

// Validar duplicatas nas oldKeys
const oldKeys = SEMANTIC_KEYS_MIGRATION.map(m => m.oldKey);
const duplicateOldKeys = oldKeys.filter((key, index) => oldKeys.indexOf(key) !== index);
if (duplicateOldKeys.length > 0) {
  console.error(`❌ ERRO: Old keys duplicadas: ${duplicateOldKeys.join(', ')}`);
} else {
  console.log('✅ Nenhuma old key duplicada');
}

// Validar hierarquia (parent keys existem)
const invalidParents = SEMANTIC_KEYS_MIGRATION.filter(m => {
  if (m.parentNewKey) {
    return !newKeys.includes(m.parentNewKey);
  }
  return false;
});

if (invalidParents.length > 0) {
  console.error(`❌ ERRO: Parent keys inválidas:`);
  invalidParents.forEach(m => {
    console.error(`   ${m.newKey} -> parent: ${m.parentNewKey} (não existe)`);
  });
} else {
  console.log('✅ Todas as hierarquias são válidas');
}

// Validar que campos com parent são do tipo correto
const invalidChildTypes = SEMANTIC_KEYS_MIGRATION.filter(m => {
  if (m.parentNewKey) {
    return m.fieldType !== 'MONEY';
  }
  return false;
});

if (invalidChildTypes.length > 0) {
  console.error(`❌ ERRO: Campos filho que não são MONEY:`);
  invalidChildTypes.forEach(m => {
    console.error(`   ${m.newKey} (${m.fieldType}) -> parent: ${m.parentNewKey}`);
  });
} else {
  console.log('✅ Todos os campos filho são MONEY');
}

// Listar campos que mudaram de nome (old != new)
const changedKeys = SEMANTIC_KEYS_MIGRATION.filter(m => m.oldKey !== m.newKey);
console.log(`\n📝 Campos que serão renomeados: ${changedKeys.length} de ${MIGRATION_STATS.totalFields}`);

// Listar campos que permaneceram iguais
const unchangedKeys = SEMANTIC_KEYS_MIGRATION.filter(m => m.oldKey === m.newKey);
console.log(`✅ Campos que já são genéricos: ${unchangedKeys.length} de ${MIGRATION_STATS.totalFields}`);

console.log('\n==========================================');
console.log('RESUMO');
console.log('==========================================\n');

if (duplicateNewKeys.length === 0 && duplicateOldKeys.length === 0 && invalidParents.length === 0 && invalidChildTypes.length === 0) {
  console.log('✅ MAPEAMENTO VÁLIDO! Pronto para migração.');
  console.log(`\n📊 Progresso Fase 2: ${MIGRATION_STATS.totalFields}/${MIGRATION_STATS.totalFields} campos (100%)`);
} else {
  console.log('❌ MAPEAMENTO INVÁLIDO! Corrija os erros acima antes de prosseguir.');
  process.exit(1);
}
