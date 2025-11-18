import { db } from './db';
import { templateFields, manualFields } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION, getNewKey } from './semantic-keys-mapping';

/**
 * Encontrar semantic keys legadas que não foram mapeadas
 */

async function findMissingMappings() {
  console.log('🔍 PROCURANDO KEYS LEGADAS NÃO MAPEADAS\n');
  console.log('==========================================\n');

  // Buscar todas as keys únicas no banco
  const templateKeys = await db
    .selectDistinct({ semanticKey: templateFields.semanticKey })
    .from(templateFields);

  const manualKeys = await db
    .selectDistinct({ semanticKey: manualFields.semanticKey })
    .from(manualFields);

  const allKeysInDb = new Set([
    ...templateKeys.map(k => k.semanticKey),
    ...manualKeys.map(k => k.semanticKey)
  ]);

  console.log(`📊 Total de semantic keys únicas no banco: ${allKeysInDb.size}\n`);

  // Classificar keys
  const genericPattern = /^(produto|custo|despesa|estoque|imobilizado|caixa|banco|aplicacao|contas_|recebimento|pagamento|categoria_|grupo_|item_|despesa_\d|produto_\d|total_|deducao|imposto|receita_financeira)/;

  const legacyKeys: string[] = [];
  const genericKeys: string[] = [];

  Array.from(allKeysInDb).forEach(key => {
    if (genericPattern.test(key)) {
      genericKeys.push(key);
    } else {
      legacyKeys.push(key);
    }
  });

  console.log(`📊 Keys genéricas: ${genericKeys.length}`);
  console.log(`📊 Keys legadas: ${legacyKeys.length}\n`);

  // Verificar quais keys legadas NÃO foram mapeadas
  const unmappedLegacyKeys = legacyKeys.filter(key => {
    return getNewKey(key) === undefined;
  });

  console.log('==========================================');
  console.log('KEYS LEGADAS SEM MAPEAMENTO');
  console.log('==========================================\n');

  if (unmappedLegacyKeys.length === 0) {
    console.log('✅ Todas as keys legadas foram mapeadas!');
  } else {
    console.log(`⚠️  ${unmappedLegacyKeys.length} keys legadas SEM mapeamento:\n`);
    unmappedLegacyKeys.sort().forEach(key => {
      console.log(`   ${key}`);
    });

    console.log('\n📝 AÇÃO NECESSÁRIA:');
    console.log('   Adicione essas keys ao arquivo semantic-keys-mapping.ts');
  }

  // Verificar se alguma key foi migrada mas não deveria
  const migratedGenericKeys = genericKeys.filter(key => {
    const mapping = SEMANTIC_KEYS_MIGRATION.find(m => m.newKey === key && m.oldKey !== key);
    return mapping !== undefined;
  });

  console.log('\n==========================================');
  console.log('RESUMO');
  console.log('==========================================\n');

  console.log(`Total de keys no banco: ${allKeysInDb.size}`);
  console.log(`  - Genéricas: ${genericKeys.length}`);
  console.log(`  - Legadas: ${legacyKeys.length}`);
  console.log(`  - Legadas não mapeadas: ${unmappedLegacyKeys.length}`);

  if (unmappedLegacyKeys.length > 0) {
    console.log('\n⚠️  ATENÇÃO: Há keys legadas não mapeadas!');
    console.log('   Essas keys ainda existem no banco e podem causar problemas nos relatórios.');
  } else {
    console.log('\n✅ Todas as keys legadas foram mapeadas com sucesso!');
  }
}

findMissingMappings()
  .then(() => {
    console.log('\n✅ Análise completa!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
