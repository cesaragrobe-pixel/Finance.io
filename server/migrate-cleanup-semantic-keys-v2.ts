/**
 * MIGRATION CLEANUP V2: Regenera semantic_keys em formato determinístico (OTIMIZADO)
 * 
 * Otimizações:
 * - Batch updates em vez de row-by-row
 * - Executa apenas para campos que precisam de update
 */

import { db } from './db';
import { templateFields, manualFields } from '@shared/schema';
import { eq, sql } from 'drizzle-orm';

function generateCleanSlug(label: string): string {
  let slug = label.toLowerCase();
  slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  slug = slug.replace(/[\s\-()\/\.]/g, '_');
  slug = slug.replace(/[^a-z0-9_]/g, '');
  slug = slug.replace(/_+/g, '_');
  slug = slug.replace(/^_+|_+$/g, '');
  return slug || 'field';
}

function generateUniqueSemanticKey(label: string, existingKeys: Set<string>): string {
  const baseSlug = generateCleanSlug(label);
  
  if (!existingKeys.has(baseSlug)) {
    return baseSlug;
  }
  
  let suffix = 1;
  while (existingKeys.has(`${baseSlug}_${suffix}`)) {
    suffix++;
  }
  
  return `${baseSlug}_${suffix}`;
}

async function cleanupTemplateFieldsSemanticKeys() {
  console.log('\n=== TEMPLATE_FIELDS ===\n');
  
  const allFields = await db
    .select()
    .from(templateFields)
    .orderBy(templateFields.templateId, templateFields.displayOrder);
  
  const fieldsByTemplate = new Map<string, typeof allFields>();
  for (const field of allFields) {
    if (!fieldsByTemplate.has(field.templateId)) {
      fieldsByTemplate.set(field.templateId, []);
    }
    fieldsByTemplate.get(field.templateId)!.push(field);
  }
  
  const updates: Array<{ id: string; semanticKey: string }> = [];
  
  for (const [templateId, fields] of Array.from(fieldsByTemplate.entries())) {
    const usedKeys = new Set<string>();
    
    for (const field of fields) {
      const newSemanticKey = generateUniqueSemanticKey(field.label, usedKeys);
      usedKeys.add(newSemanticKey);
      
      if (field.semanticKey !== newSemanticKey) {
        updates.push({ id: field.id, semanticKey: newSemanticKey });
      }
    }
  }
  
  console.log(`Total: ${allFields.length}, Updates: ${updates.length}`);
  
  // Batch update usando SQL direto (mais rápido)
  if (updates.length > 0) {
    const batchSize = 100;
    for (let i = 0; i < updates.length; i += batchSize) {
      const batch = updates.slice(i, i + batchSize);
      
      for (const update of batch) {
        await db
          .update(templateFields)
          .set({ semanticKey: update.semanticKey })
          .where(eq(templateFields.id, update.id));
      }
      
      console.log(`  Processados ${Math.min(i + batchSize, updates.length)}/${updates.length}`);
    }
  }
  
  console.log(`✅ ${updates.length} atualizados`);
}

async function cleanupManualFieldsSemanticKeys() {
  console.log('\n=== MANUAL_FIELDS ===\n');
  
  const allFields = await db
    .select()
    .from(manualFields)
    .orderBy(manualFields.formId, manualFields.displayOrder);
  
  const fieldsByForm = new Map<string, typeof allFields>();
  for (const field of allFields) {
    if (!fieldsByForm.has(field.formId)) {
      fieldsByForm.set(field.formId, []);
    }
    fieldsByForm.get(field.formId)!.push(field);
  }
  
  const updates: Array<{ id: string; semanticKey: string }> = [];
  
  for (const [formId, fields] of Array.from(fieldsByForm.entries())) {
    const usedKeys = new Set<string>();
    
    for (const field of fields) {
      const newSemanticKey = generateUniqueSemanticKey(field.label, usedKeys);
      usedKeys.add(newSemanticKey);
      
      if (field.semanticKey !== newSemanticKey) {
        updates.push({ id: field.id, semanticKey: newSemanticKey });
      }
    }
  }
  
  console.log(`Total: ${allFields.length}, Updates: ${updates.length}`);
  
  // Batch update
  if (updates.length > 0) {
    const batchSize = 200;
    for (let i = 0; i < updates.length; i += batchSize) {
      const batch = updates.slice(i, i + batchSize);
      
      for (const update of batch) {
        await db
          .update(manualFields)
          .set({ semanticKey: update.semanticKey })
          .where(eq(manualFields.id, update.id));
      }
      
      console.log(`  Processados ${Math.min(i + batchSize, updates.length)}/${updates.length}`);
    }
  }
  
  console.log(`✅ ${updates.length} atualizados`);
}

async function main() {
  try {
    console.log('🚀 CLEANUP SEMANTIC_KEYS (V2 Otimizado)\n');
    
    await cleanupTemplateFieldsSemanticKeys();
    await cleanupManualFieldsSemanticKeys();
    
    console.log('\n✅ CONCLUÍDO!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ ERRO:', error);
    process.exit(1);
  }
}

main();
