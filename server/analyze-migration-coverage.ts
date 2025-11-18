import { db } from './db';
import { templateFields } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION, getNewKey } from './semantic-keys-mapping';

async function analyzeMigrationCoverage() {
  console.log('🔍 ANALISANDO COBERTURA DO MAPEAMENTO\n');
  console.log('==========================================\n');

  // Buscar todos os semantic keys únicos
  const allKeys = await db
    .selectDistinct({ semanticKey: templateFields.semanticKey })
    .from(templateFields);

  const existingKeys = allKeys.map(k => k.semanticKey).sort();
  
  console.log(`📊 Total de semantic keys únicos no banco: ${existingKeys.length}\n`);

  // Classificar keys
  const mapped = existingKeys.filter(key => {
    const newKey = getNewKey(key);
    return newKey !== undefined && newKey !== key;
  });

  const alreadyGeneric = existingKeys.filter(key => {
    const newKey = getNewKey(key);
    return newKey !== undefined && newKey === key;
  });

  const notMapped = existingKeys.filter(key => {
    return getNewKey(key) === undefined;
  });

  console.log(`✅ Keys que serão migradas: ${mapped.length}`);
  console.log(`✅ Keys já genéricas (sem alteração): ${alreadyGeneric.length}`);
  console.log(`⚠️  Keys SEM mapeamento: ${notMapped.length}\n`);

  if (notMapped.length > 0) {
    console.log('==========================================');
    console.log('KEYS SEM MAPEAMENTO (PRECISAM SER ADICIONADAS)');
    console.log('==========================================\n');
    
    // Agrupar por padrão
    const patterns: Record<string, string[]> = {};
    notMapped.forEach(key => {
      const prefix = key.split('_')[0];
      if (!patterns[prefix]) patterns[prefix] = [];
      patterns[prefix].push(key);
    });

    Object.entries(patterns).forEach(([prefix, keys]) => {
      console.log(`\n${prefix.toUpperCase()}_ (${keys.length} keys):`);
      keys.slice(0, 10).forEach(k => console.log(`   ${k}`));
      if (keys.length > 10) {
        console.log(`   ... e mais ${keys.length - 10} keys`);
      }
    });
  }

  console.log('\n==========================================');
  console.log('RESUMO');
  console.log('==========================================\n');

  const coverage = ((mapped.length + alreadyGeneric.length) / existingKeys.length * 100).toFixed(1);
  console.log(`📊 Cobertura do mapeamento: ${coverage}%`);
  console.log(`   ${mapped.length + alreadyGeneric.length}/${existingKeys.length} keys mapeadas`);

  if (notMapped.length === 0) {
    console.log('\n✅ MAPEAMENTO 100% COMPLETO! Pronto para migração.');
  } else {
    console.log(`\n⚠️  FALTAM ${notMapped.length} keys para completar o mapeamento.`);
  }
}

analyzeMigrationCoverage()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
