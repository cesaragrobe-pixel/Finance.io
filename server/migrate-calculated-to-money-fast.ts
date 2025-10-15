import { db } from "./db";
import { sql } from "drizzle-orm";

/**
 * Script de Migração OTIMIZADO: Distribuir valores de campos CALCULATED para campos MONEY filhos
 * Versão rápida usando SQL direto
 */

async function migrateCalculatedToMoneyFast() {
  console.log("🚀 Iniciando migração OTIMIZADA de valores CALCULATED → MONEY...\n");

  try {
    // Passo 1: Deletar valores existentes dos campos MONEY filhos de CALCULATED
    console.log("🗑️  Limpando valores existentes de campos MONEY filhos...");
    
    await db.execute(sql`
      DELETE FROM manual_field_values
      WHERE field_id IN (
        SELECT mf.id 
        FROM manual_fields mf
        JOIN manual_fields pf ON mf.parent_field_id = pf.id
        WHERE mf.field_type = 'MONEY'
          AND pf.field_type = 'CALCULATED'
      )
    `);

    console.log(`✅ Valores antigos removidos`);

    // Passo 2: Distribuir valores para campos MONEY filhos
    console.log("\n📊 Distribuindo valores dos campos CALCULATED para filhos MONEY...");
    
    const distributionResult = await db.execute(sql`
      WITH calculated_with_children AS (
        -- Buscar CALCULATED com valores e seus filhos MONEY
        SELECT 
          fv.id as value_id,
          fv.field_id as calculated_field_id,
          f.label as calculated_label,
          fv.value as calculated_value,
          mf.id as child_field_id,
          mf.label as child_label,
          COUNT(*) OVER (PARTITION BY fv.field_id) as children_count,
          ROUND(CAST(fv.value AS NUMERIC) / COUNT(*) OVER (PARTITION BY fv.field_id)) as value_per_child
        FROM manual_field_values fv
        JOIN manual_fields f ON fv.field_id = f.id
        JOIN manual_fields mf ON mf.parent_field_id = f.id
        WHERE f.field_type = 'CALCULATED'
          AND mf.field_type = 'MONEY'
          AND fv.value IS NOT NULL
          AND fv.value != '0'
          AND fv.value != '0.00'
      )
      -- Inserir valores nos filhos MONEY
      INSERT INTO manual_field_values (field_id, value, created_at, updated_at)
      SELECT 
        child_field_id,
        CAST(value_per_child AS TEXT),
        NOW(),
        NOW()
      FROM calculated_with_children
    `);

    console.log(`✅ Valores distribuídos para campos MONEY filhos`);

    // Passo 3: Remover valores dos campos CALCULATED
    console.log("\n🗑️  Removendo valores dos campos CALCULATED...");
    
    const deleteResult = await db.execute(sql`
      DELETE FROM manual_field_values
      WHERE field_id IN (
        SELECT id FROM manual_fields WHERE field_type = 'CALCULATED'
      )
    `);

    console.log(`✅ Valores removidos dos campos CALCULATED`);

    // Passo 3: Verificar resultado
    console.log("\n📋 Verificando resultado...");
    
    const verification = await db.execute(sql`
      SELECT 
        (SELECT COUNT(*) FROM manual_field_values fv 
         JOIN manual_fields f ON fv.field_id = f.id 
         WHERE f.field_type = 'CALCULATED') as calculated_com_valores,
        (SELECT COUNT(DISTINCT f.id) FROM manual_fields f 
         JOIN manual_fields mf ON mf.parent_field_id = f.id 
         WHERE f.field_type = 'CALCULATED' AND mf.field_type = 'MONEY') as calculated_fields_total,
        (SELECT COUNT(*) FROM manual_field_values fv
         JOIN manual_fields f ON fv.field_id = f.id
         WHERE f.field_type = 'MONEY' 
           AND f.parent_field_id IN (SELECT id FROM manual_fields WHERE field_type = 'CALCULATED')) as money_com_valores
    `);

    const stats = verification.rows[0];

    console.log("\n" + "=".repeat(80));
    console.log("✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!");
    console.log("=".repeat(80));
    console.log(`📊 Campos CALCULATED com valores remanescentes: ${stats.calculated_com_valores}`);
    console.log(`👶 Campos MONEY (filhos de CALCULATED) com valores: ${stats.money_com_valores}`);
    console.log(`📁 Total de campos CALCULATED processados: ${stats.calculated_fields_total}`);
    console.log("=".repeat(80));

    if (Number(stats.calculated_com_valores) > 0) {
      console.log("\n⚠️  ATENÇÃO: Ainda há campos CALCULATED com valores!");
      console.log("   Isso pode indicar campos sem filhos MONEY ou erro no processamento.");
    } else {
      console.log("\n🎉 Perfeito! Todos os campos CALCULATED agora apenas calculam (sem valores próprios)");
      console.log("🔄 Campos MONEY agora contêm os valores distribuídos");
    }

  } catch (error) {
    console.error("\n❌ ERRO durante a migração:", error);
    throw error;
  }
}

// Executar migração
migrateCalculatedToMoneyFast()
  .then(() => {
    console.log("\n✅ Script finalizado com sucesso!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script finalizado com erro:", error);
    process.exit(1);
  });
