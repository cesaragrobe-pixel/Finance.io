import { db } from './db';
import { templateFields, manualFields } from '../shared/schema';
import { SEMANTIC_KEYS_MIGRATION } from './semantic-keys-mapping';
import { eq } from 'drizzle-orm';

/**
 * Verificar se a migração foi concluída com sucesso
 */

async function verifyMigration() {
  console.log('🔍 VERIFICANDO MIGRAÇÃO\n');
  console.log('==========================================\n');

  const keysToCheck = SEMANTIC_KEYS_MIGRATION.filter(m => m.oldKey !== m.newKey);
  
  console.log(`📊 Verificando ${keysToCheck.length} keys antigas...\n`);

  let oldKeysFoundInTemplates = 0;
  let oldKeysFoundInManual = 0;
  const issues: string[] = [];

  // Verificar se ainda existem keys antigas
  for (const mapping of keysToCheck) {
    const inTemplates = await db
      .select()
      .from(templateFields)
      .where(eq(templateFields.semanticKey, mapping.oldKey));

    const inManual = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.semanticKey, mapping.oldKey));

    if (inTemplates.length > 0) {
      oldKeysFoundInTemplates += inTemplates.length;
      issues.push(`❌ ${mapping.oldKey} ainda existe em template_fields (${inTemplates.length} registros)`);
    }

    if (inManual.length > 0) {
      oldKeysFoundInManual += inManual.length;
      issues.push(`❌ ${mapping.oldKey} ainda existe em manual_fields (${inManual.length} registros)`);
    }
  }

  // Verificar se as novas keys existem
  console.log('📊 Verificando se novas keys foram criadas...\n');
  
  let newKeysFoundInTemplates = 0;
  let newKeysFoundInManual = 0;

  for (const mapping of keysToCheck) {
    const inTemplates = await db
      .select()
      .from(templateFields)
      .where(eq(templateFields.semanticKey, mapping.newKey));

    const inManual = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.semanticKey, mapping.newKey));

    if (inTemplates.length > 0) {
      newKeysFoundInTemplates += inTemplates.length;
    }

    if (inManual.length > 0) {
      newKeysFoundInManual += inManual.length;
    }
  }

  // Resultados
  console.log('==========================================');
  console.log('RESULTADOS DA VERIFICAÇÃO');
  console.log('==========================================\n');

  if (oldKeysFoundInTemplates > 0 || oldKeysFoundInManual > 0) {
    console.log('❌ MIGRAÇÃO INCOMPLETA!\n');
    console.log(`Keys antigas ainda encontradas:`);
    console.log(`   Template fields: ${oldKeysFoundInTemplates}`);
    console.log(`   Manual fields: ${oldKeysFoundInManual}\n`);
    
    console.log('Problemas encontrados:');
    issues.forEach(issue => console.log(issue));
  } else {
    console.log('✅ NENHUMA KEY ANTIGA ENCONTRADA!\n');
  }

  console.log('Novas keys encontradas:');
  console.log(`   Template fields: ${newKeysFoundInTemplates}`);
  console.log(`   Manual fields: ${newKeysFoundInManual}\n`);

  if (oldKeysFoundInTemplates === 0 && oldKeysFoundInManual === 0 && 
      newKeysFoundInTemplates > 0 && newKeysFoundInManual > 0) {
    console.log('🎉 MIGRAÇÃO 100% CONCLUÍDA COM SUCESSO!');
    console.log('   Todas as semantic keys antigas foram migradas para genéricas.');
  }
}

verifyMigration()
  .then(() => {
    console.log('\n✅ Verificação completa!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
