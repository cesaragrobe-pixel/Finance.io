import { db } from './db';
import { dreFieldMapping, balanceSheetFieldMapping } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION, getNewKey, getOldKey } from './semantic-keys-mapping';

async function checkExistingMappings() {
  console.log('🔍 VERIFICANDO MAPEAMENTOS EXISTENTES\n');

  // DRE Mappings
  console.log('==========================================');
  console.log('DRE FIELD MAPPINGS');
  console.log('==========================================\n');

  const dreMappings = await db.select().from(dreFieldMapping);
  console.log(`📊 Total de mapeamentos DRE: ${dreMappings.length}\n`);

  // Extrair todas as semantic keys usadas
  const dreSemanticKeys = new Set<string>();
  dreMappings.forEach(m => {
    if (m.semanticKeys) {
      m.semanticKeys.forEach(key => dreSemanticKeys.add(key));
    }
  });

  console.log(`🔑 Semantic keys únicas usadas: ${dreSemanticKeys.size}`);
  
  // Ver exemplos
  const dreKeysArray = Array.from(dreSemanticKeys);
  console.log('\n📋 Exemplos de semantic keys no DRE:');
  dreKeysArray.slice(0, 15).forEach(key => {
    const oldKey = getOldKey(key);
    if (oldKey && oldKey !== key) {
      console.log(`   ${key} ← corresponde a "${oldKey}" (legacy)`);
    } else {
      console.log(`   ${key} (já genérico ou não mapeado)`);
    }
  });

  // Balance Sheet Mappings
  console.log('\n==========================================');
  console.log('BALANCE SHEET FIELD MAPPINGS');
  console.log('==========================================\n');

  const balanceMappings = await db.select().from(balanceSheetFieldMapping);
  console.log(`📊 Total de mapeamentos Balanço: ${balanceMappings.length}\n`);

  const balanceSemanticKeys = new Set<string>();
  balanceMappings.forEach(m => {
    if (m.semanticKeys) {
      m.semanticKeys.forEach(key => balanceSemanticKeys.add(key));
    }
  });

  console.log(`🔑 Semantic keys únicas usadas: ${balanceSemanticKeys.size}`);
  
  const balanceKeysArray = Array.from(balanceSemanticKeys);
  console.log('\n📋 Exemplos de semantic keys no Balanço:');
  balanceKeysArray.slice(0, 15).forEach(key => {
    const oldKey = getOldKey(key);
    if (oldKey && oldKey !== key) {
      console.log(`   ${key} ← corresponde a "${oldKey}" (legacy)`);
    } else {
      console.log(`   ${key} (já genérico ou não mapeado)`);
    }
  });

  console.log('\n==========================================');
  console.log('ANÁLISE');
  console.log('==========================================\n');

  console.log('✅ Os mapeamentos DRE e Balanço já usam semantic keys genéricas.');
  console.log('✅ Essas keys foram criadas separadamente e podem não corresponder');
  console.log('   exatamente às keys antigas do sistema (pao_frances, etc).');
  console.log('\n📌 IMPORTANTE: O sistema atual tem DOIS conjuntos de semantic keys:');
  console.log('   1. Keys antigas nas tabelas fields/manual_data (pao_frances, bolo_simples)');
  console.log('   2. Keys genéricas nos mapeamentos (receita_produto_1, custo_imposto_1)');
  console.log('\n🎯 SOLUÇÃO: Precisamos migrar as keys antigas → genéricas definidas');
  console.log('   em semantic-keys-mapping.ts para unificar todo o sistema.');
}

checkExistingMappings()
  .then(() => {
    console.log('\n✅ Verificação completa!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
