import { db } from './db';
import { templateFields, manualFields } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION } from './semantic-keys-mapping';
import { eq } from 'drizzle-orm';

/**
 * Script de migração para renomear semantic keys legadas → genéricas
 * 
 * Migra dados em:
 * - template_fields
 * - manual_fields
 */

async function migrateSemanticKeys() {
  console.log('🚀 INICIANDO MIGRAÇÃO DE SEMANTIC KEYS\n');
  console.log('==========================================\n');

  // Filtrar apenas mapeamentos que precisam mudança
  const keysToMigrate = SEMANTIC_KEYS_MIGRATION.filter(m => m.oldKey !== m.newKey);
  
  console.log(`📊 Total de keys a migrar: ${keysToMigrate.length} de ${SEMANTIC_KEYS_MIGRATION.length}\n`);

  let templateFieldsUpdated = 0;
  let manualFieldsUpdated = 0;

  try {
    // Executar migração dentro de uma transação para garantir atomicidade
    await db.transaction(async (tx) => {
      // Migrar template_fields
      console.log('==========================================');
      console.log('MIGRANDO TEMPLATE_FIELDS');
      console.log('==========================================\n');

      for (const mapping of keysToMigrate) {
        const result = await tx
          .update(templateFields)
          .set({ semanticKey: mapping.newKey })
          .where(eq(templateFields.semanticKey, mapping.oldKey));

        // @ts-ignore - result pode ter rowCount
        const count = result?.rowCount || 0;
        
        if (count > 0) {
          console.log(`✅ ${mapping.oldKey} → ${mapping.newKey} (${count} registros)`);
          templateFieldsUpdated += count;
        }
      }

      console.log(`\n📊 Template fields migrados: ${templateFieldsUpdated}`);

      // Migrar manual_fields
      console.log('\n==========================================');
      console.log('MIGRANDO MANUAL_FIELDS');
      console.log('==========================================\n');

      for (const mapping of keysToMigrate) {
        const result = await tx
          .update(manualFields)
          .set({ semanticKey: mapping.newKey })
          .where(eq(manualFields.semanticKey, mapping.oldKey));

        // @ts-ignore
        const count = result?.rowCount || 0;
        
        if (count > 0) {
          console.log(`✅ ${mapping.oldKey} → ${mapping.newKey} (${count} registros)`);
          manualFieldsUpdated += count;
        }
      }

      console.log(`\n📊 Manual fields migrados: ${manualFieldsUpdated}`);
    });

    // Resumo de sucesso
    console.log('\n==========================================');
    console.log('RESUMO DA MIGRAÇÃO');
    console.log('==========================================\n');

    console.log(`✅ Template fields migrados: ${templateFieldsUpdated}`);
    console.log(`✅ Manual fields migrados: ${manualFieldsUpdated}`);
    console.log('\n🎉 MIGRAÇÃO CONCLUÍDA COM SUCESSO!');
    console.log('   Todas as mudanças foram aplicadas de forma atômica.');

  } catch (error) {
    // Rollback automático em caso de erro
    console.log('\n==========================================');
    console.log('❌ ERRO NA MIGRAÇÃO');
    console.log('==========================================\n');
    console.error(error);
    console.log('\n⚠️  ROLLBACK AUTOMÁTICO EXECUTADO');
    console.log('   Nenhuma mudança foi aplicada ao banco de dados.');
    throw error;
  }
}

// Executar migração
migrateSemanticKeys()
  .then(() => {
    console.log('\n✅ Script finalizado!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  });
