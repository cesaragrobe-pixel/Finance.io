import { db } from './db';
import { templateFields, manualFields } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION } from './semantic-keys-mapping';
import { eq } from 'drizzle-orm';

/**
 * Validação pré-migração: verifica quantos registros serão afetados
 */

async function validateMigration() {
  console.log('🔍 VALIDAÇÃO PRÉ-MIGRAÇÃO\n');
  console.log('==========================================\n');

  const keysToMigrate = SEMANTIC_KEYS_MIGRATION.filter(m => m.oldKey !== m.newKey);
  
  console.log(`📊 Total de keys a migrar: ${keysToMigrate.length}\n`);

  let templateFieldsCount = 0;
  let manualFieldsCount = 0;
  const details: Array<{oldKey: string, newKey: string, template: number, manual: number}> = [];

  // Contar registros que serão afetados
  for (const mapping of keysToMigrate) {
    // Template fields
    const templateCount = await db
      .select()
      .from(templateFields)
      .where(eq(templateFields.semanticKey, mapping.oldKey));

    // Manual fields
    const manualCount = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.semanticKey, mapping.oldKey));

    const tCount = templateCount.length;
    const mCount = manualCount.length;

    if (tCount > 0 || mCount > 0) {
      details.push({
        oldKey: mapping.oldKey,
        newKey: mapping.newKey,
        template: tCount,
        manual: mCount
      });
      templateFieldsCount += tCount;
      manualFieldsCount += mCount;
    }
  }

  // Mostrar detalhes
  console.log('==========================================');
  console.log('REGISTROS QUE SERÃO MIGRADOS');
  console.log('==========================================\n');

  if (details.length === 0) {
    console.log('⚠️  Nenhum registro encontrado com as keys antigas!');
    console.log('   Isso pode significar que:');
    console.log('   1. A migração já foi executada anteriormente');
    console.log('   2. Os templates usam keys diferentes das esperadas');
  } else {
    details.forEach(d => {
      console.log(`${d.oldKey} → ${d.newKey}`);
      console.log(`   Template fields: ${d.template}`);
      console.log(`   Manual fields: ${d.manual}\n`);
    });
  }

  // Resumo
  console.log('==========================================');
  console.log('RESUMO');
  console.log('==========================================\n');

  console.log(`📊 Total template_fields a migrar: ${templateFieldsCount}`);
  console.log(`📊 Total manual_fields a migrar: ${manualFieldsCount}`);
  console.log(`📊 Total geral: ${templateFieldsCount + manualFieldsCount}\n`);

  if (templateFieldsCount + manualFieldsCount > 0) {
    console.log('✅ Migração necessária!');
    console.log('   Execute: npx tsx server/migrate-semantic-keys.ts');
  } else {
    console.log('ℹ️  Nenhuma migração necessária.');
  }
}

validateMigration()
  .then(() => {
    console.log('\n✅ Validação completa!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
