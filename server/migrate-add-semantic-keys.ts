import { db } from "./db";
import { templateFields, manualFields } from "@shared/schema";
import { sql } from "drizzle-orm";

/**
 * Script de migração para adicionar semantic_key a todos os campos existentes
 * 
 * Este script:
 * 1. Gera semantic_keys para todos os campos em template_fields que não têm
 * 2. Gera semantic_keys para todos os campos em manual_fields que não têm
 * 
 * A semantic_key é um identificador estável baseado no label original do campo.
 * Ela nunca muda, mesmo que o usuário renomeie o campo (label).
 */

// Helper: Converter label para semantic_key válida
function generateSemanticKey(label: string, existingKeys: Set<string>): string {
  // 1. Converter para minúsculas
  let key = label.toLowerCase();
  
  // 2. Remover acentos
  key = key.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // 3. Substituir espaços, hífens e outros separadores por underscore
  key = key.replace(/[\s\-()\/\.]/g, '_');
  
  // 4. Remover caracteres especiais (manter apenas letras, números e underscore)
  key = key.replace(/[^a-z0-9_]/g, '');
  
  // 5. Remover underscores múltiplos consecutivos
  key = key.replace(/_+/g, '_');
  
  // 6. Remover underscores no início e fim
  key = key.replace(/^_+|_+$/g, '');
  
  // 7. Se a key está vazia, usar 'field' como base
  if (!key) {
    key = 'field';
  }
  
  // 8. Garantir unicidade: se já existe, adicionar sufixo numérico
  let finalKey = key;
  let counter = 1;
  while (existingKeys.has(finalKey)) {
    finalKey = `${key}_${counter}`;
    counter++;
  }
  
  existingKeys.add(finalKey);
  return finalKey;
}

async function migrateTemplateFields() {
  console.log('📋 Migrando template_fields...');
  
  // Buscar todos os campos sem semantic_key
  const fields = await db.execute(sql`
    SELECT id, label, tab
    FROM template_fields
    WHERE semantic_key IS NULL
    ORDER BY created_at
  `);
  
  if (fields.rows.length === 0) {
    console.log('✅ Nenhum campo sem semantic_key em template_fields\n');
    return;
  }
  
  console.log(`📝 Encontrados ${fields.rows.length} campos sem semantic_key`);
  
  // Mapa para garantir unicidade (por tab)
  const keysByTab = new Map<string, Set<string>>();
  
  let updated = 0;
  
  for (const field of fields.rows as any[]) {
    const tab = field.tab || 'global';
    
    if (!keysByTab.has(tab)) {
      keysByTab.set(tab, new Set());
    }
    
    const existingKeys = keysByTab.get(tab)!;
    const semanticKey = generateSemanticKey(field.label, existingKeys);
    
    // Atualizar o campo
    await db.execute(sql`
      UPDATE template_fields
      SET semantic_key = ${semanticKey}
      WHERE id = ${field.id}
    `);
    
    updated++;
    console.log(`   ✓ ${field.label} → ${semanticKey}`);
  }
  
  console.log(`✅ ${updated} campos atualizados em template_fields\n`);
}

async function migrateManualFields() {
  console.log('📝 Migrando manual_fields...');
  
  // Buscar todos os campos sem semantic_key
  const fields = await db.execute(sql`
    SELECT id, label, tab_name as "tabName"
    FROM manual_fields
    WHERE semantic_key IS NULL
    ORDER BY created_at
    LIMIT 6000
  `);
  
  if (fields.rows.length === 0) {
    console.log('✅ Nenhum campo sem semantic_key em manual_fields\n');
    return;
  }
  
  console.log(`📝 Encontrados ${fields.rows.length} campos sem semantic_key`);
  console.log('⏳ Gerando semantic_keys...');
  
  // Mapa para garantir unicidade (por tabName)
  const keysByTab = new Map<string, Set<string>>();
  
  // Coletar todos os updates em memória primeiro
  const updates: Array<{id: string, semanticKey: string}> = [];
  
  for (const field of fields.rows as any[]) {
    const tab = field.tabName || 'global';
    
    if (!keysByTab.has(tab)) {
      keysByTab.set(tab, new Set());
    }
    
    const existingKeys = keysByTab.get(tab)!;
    const semanticKey = generateSemanticKey(field.label, existingKeys);
    
    updates.push({
      id: field.id,
      semanticKey
    });
  }
  
  console.log(`⏳ Aplicando ${updates.length} updates em lote...`);
  
  // Aplicar updates em lotes paralelos de 100
  const BATCH_SIZE = 100;
  let updated = 0;
  
  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);
    
    // Executar updates em paralelo dentro do batch
    await Promise.all(
      batch.map(u => 
        db.execute(sql`
          UPDATE manual_fields
          SET semantic_key = ${u.semanticKey}
          WHERE id = ${u.id}
        `)
      )
    );
    
    updated += batch.length;
    if (updated % 500 === 0 || updated === updates.length) {
      console.log(`   ✓ ${updated}/${updates.length} campos atualizados`);
    }
  }
  
  console.log(`✅ ${updated} campos atualizados em manual_fields\n`);
}

async function main() {
  console.log('🔄 Iniciando migração de semantic_keys...\n');
  
  try {
    await migrateTemplateFields();
    await migrateManualFields();
    
    console.log('🎉 Migração concluída com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    process.exit(1);
  }
}

main();
