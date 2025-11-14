/**
 * MIGRATION CLEANUP: Regenera todos semantic_keys em formato determinístico
 * 
 * OBJETIVO:
 * - Remover suffixos UUID aleatórios (caixa_geral_a1b2c3d4 → caixa_geral)
 * - Padronizar formato (slug limpo + sufixo numérico quando necessário)
 * - Garantir unicidade dentro de cada scope (templateId ou formId)
 * 
 * EXECUÇÃO:
 * 1. Para cada template: regenerar semantic_keys de todos seus campos
 * 2. Para cada form: regenerar semantic_keys de todos seus campos
 * 3. Preservar semantic_keys que já estão no formato correto
 */

import { db } from './db';
import { templateFields, manualFields } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Gera slug limpo a partir de um label
 * Exemplo: "Caixa Geral" → "caixa_geral"
 */
function generateCleanSlug(label: string): string {
  let slug = label.toLowerCase();
  
  // Remover acentos
  slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Substituir separadores por underscore
  slug = slug.replace(/[\s\-()\/\.]/g, '_');
  
  // Remover caracteres especiais
  slug = slug.replace(/[^a-z0-9_]/g, '');
  
  // Remover underscores múltiplos
  slug = slug.replace(/_+/g, '_');
  
  // Remover underscores no início e fim
  slug = slug.replace(/^_+|_+$/g, '');
  
  // Fallback se vazio
  if (!slug) {
    slug = 'field';
  }
  
  return slug;
}

/**
 * Gera semantic_key único dentro de um conjunto de keys existentes
 * Usa sufixo numérico apenas quando necessário
 */
function generateUniqueSemanticKey(
  label: string,
  existingKeys: Set<string>
): string {
  const baseSlug = generateCleanSlug(label);
  
  // Se o slug base não existe, usar ele
  if (!existingKeys.has(baseSlug)) {
    return baseSlug;
  }
  
  // Se existe, encontrar o próximo sufixo numérico disponível
  let suffix = 1;
  while (existingKeys.has(`${baseSlug}_${suffix}`)) {
    suffix++;
  }
  
  return `${baseSlug}_${suffix}`;
}

async function cleanupTemplateFieldsSemanticKeys() {
  console.log('\n=== LIMPANDO SEMANTIC_KEYS DE TEMPLATE_FIELDS ===\n');
  
  // Buscar todos os templates
  const allTemplateFields = await db
    .select()
    .from(templateFields)
    .orderBy(templateFields.templateId, templateFields.displayOrder);
  
  // Agrupar por templateId
  const fieldsByTemplate = new Map<string, typeof allTemplateFields>();
  for (const field of allTemplateFields) {
    if (!fieldsByTemplate.has(field.templateId)) {
      fieldsByTemplate.set(field.templateId, []);
    }
    fieldsByTemplate.get(field.templateId)!.push(field);
  }
  
  let totalUpdated = 0;
  let totalPreserved = 0;
  
  // Para cada template, regenerar semantic_keys
  for (const [templateId, fields] of Array.from(fieldsByTemplate.entries())) {
    console.log(`\nProcessando template ${templateId} (${fields.length} campos)...`);
    
    const usedKeys = new Set<string>();
    
    for (const field of fields) {
      const newSemanticKey = generateUniqueSemanticKey(field.label, usedKeys);
      usedKeys.add(newSemanticKey);
      
      // Se o semantic_key mudou, atualizar no banco
      if (field.semanticKey !== newSemanticKey) {
        await db
          .update(templateFields)
          .set({ semanticKey: newSemanticKey })
          .where(eq(templateFields.id, field.id));
        
        console.log(`  ✓ ${field.label}: "${field.semanticKey}" → "${newSemanticKey}"`);
        totalUpdated++;
      } else {
        console.log(`  → ${field.label}: "${field.semanticKey}" (preservado)`);
        totalPreserved++;
      }
    }
  }
  
  console.log(`\n✅ Template Fields: ${totalUpdated} atualizados, ${totalPreserved} preservados`);
}

async function cleanupManualFieldsSemanticKeys() {
  console.log('\n=== LIMPANDO SEMANTIC_KEYS DE MANUAL_FIELDS ===\n');
  
  // Buscar todos os campos manuais
  const allManualFields = await db
    .select()
    .from(manualFields)
    .orderBy(manualFields.formId, manualFields.displayOrder);
  
  // Agrupar por formId
  const fieldsByForm = new Map<string, typeof allManualFields>();
  for (const field of allManualFields) {
    if (!fieldsByForm.has(field.formId)) {
      fieldsByForm.set(field.formId, []);
    }
    fieldsByForm.get(field.formId)!.push(field);
  }
  
  let totalUpdated = 0;
  let totalPreserved = 0;
  let formCount = 0;
  
  // Para cada form, regenerar semantic_keys
  for (const [formId, fields] of Array.from(fieldsByForm.entries())) {
    formCount++;
    if (formCount % 10 === 0) {
      console.log(`\nProcessando form ${formCount}/${fieldsByForm.size}...`);
    }
    
    const usedKeys = new Set<string>();
    
    for (const field of fields) {
      const newSemanticKey = generateUniqueSemanticKey(field.label, usedKeys);
      usedKeys.add(newSemanticKey);
      
      // Se o semantic_key mudou, atualizar no banco
      if (field.semanticKey !== newSemanticKey) {
        await db
          .update(manualFields)
          .set({ semanticKey: newSemanticKey })
          .where(eq(manualFields.id, field.id));
        
        totalUpdated++;
      } else {
        totalPreserved++;
      }
    }
  }
  
  console.log(`\n✅ Manual Fields: ${totalUpdated} atualizados, ${totalPreserved} preservados (${formCount} forms)`);
}

async function main() {
  try {
    console.log('🚀 Iniciando cleanup de semantic_keys...\n');
    
    await cleanupTemplateFieldsSemanticKeys();
    await cleanupManualFieldsSemanticKeys();
    
    console.log('\n✅ CLEANUP CONCLUÍDO COM SUCESSO!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ ERRO:', error);
    process.exit(1);
  }
}

main();
