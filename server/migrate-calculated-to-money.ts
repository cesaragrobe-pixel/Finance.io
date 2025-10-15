import { db } from "./db";
import { manualFields, manualFieldValues, manualForms, manualEntryPeriods } from "@shared/schema";
import { eq, and, isNotNull } from "drizzle-orm";

/**
 * Script de Migração: Distribuir valores de campos CALCULATED para campos MONEY filhos
 * 
 * PROBLEMA: Campos CALCULATED foram criados para apenas calcular a soma dos filhos,
 * mas nos 60 períodos históricos, valores foram inseridos diretamente neles.
 * 
 * SOLUÇÃO: Este script distribui os valores dos CALCULATED proporcionalmente
 * para os campos MONEY filhos, e remove os valores dos CALCULATED.
 */

interface MigrationLog {
  periodId: string;
  month: number;
  year: number;
  calculatedFieldId: string;
  calculatedFieldLabel: string;
  originalValue: string;
  childrenCount: number;
  valuePerChild: string;
  childrenUpdated: Array<{ id: string; label: string; newValue: string }>;
}

async function migrateCalculatedToMoney() {
  console.log("🚀 Iniciando migração de valores CALCULATED → MONEY...\n");
  
  const logs: MigrationLog[] = [];
  let totalCalculatedProcessed = 0;
  let totalChildrenUpdated = 0;

  try {
    // 1. Buscar todos os campos CALCULATED que têm valores próprios
    const calculatedFieldsWithValues = await db
      .select({
        valueId: manualFieldValues.id,
        fieldId: manualFields.id,
        fieldLabel: manualFields.label,
        fieldType: manualFields.fieldType,
        value: manualFieldValues.value,
        formId: manualFields.formId,
        tabName: manualFields.tabName,
        periodId: manualForms.periodId,
        month: manualEntryPeriods.month,
        year: manualEntryPeriods.year,
      })
      .from(manualFieldValues)
      .innerJoin(manualFields, eq(manualFieldValues.fieldId, manualFields.id))
      .innerJoin(manualForms, eq(manualFields.formId, manualForms.id))
      .innerJoin(manualEntryPeriods, eq(manualForms.periodId, manualEntryPeriods.id))
      .where(
        and(
          eq(manualFields.fieldType, "CALCULATED"),
          isNotNull(manualFieldValues.value)
        )
      );

    console.log(`📊 Encontrados ${calculatedFieldsWithValues.length} campos CALCULATED com valores próprios\n`);

    // 2. Processar cada campo CALCULATED
    for (const calculatedField of calculatedFieldsWithValues) {
      const { valueId, fieldId, fieldLabel, value, formId, tabName, periodId, month, year } = calculatedField;

      // Pular valores zerados ou vazios
      if (!value || value === "0" || value === "0.00") {
        console.log(`⏭️  Pulando ${fieldLabel} (${month}/${year}) - valor zerado`);
        continue;
      }

      console.log(`\n📦 Processando: ${fieldLabel} (${month}/${year})`);
      console.log(`   Valor original: ${value}`);

      // 3. Buscar campos MONEY filhos deste CALCULATED
      const childrenFields = await db
        .select({
          id: manualFields.id,
          label: manualFields.label,
          fieldType: manualFields.fieldType,
        })
        .from(manualFields)
        .where(
          and(
            eq(manualFields.parentFieldId, fieldId),
            eq(manualFields.fieldType, "MONEY")
          )
        );

      if (childrenFields.length === 0) {
        console.log(`   ⚠️  Nenhum campo MONEY filho encontrado - PULANDO`);
        continue;
      }

      console.log(`   👶 Encontrados ${childrenFields.length} campos filhos (MONEY)`);

      // 4. Calcular valor a distribuir para cada filho
      const originalValue = parseFloat(value);
      const valuePerChild = Math.round(originalValue / childrenFields.length);
      
      console.log(`   💰 Valor por filho: ${valuePerChild} centavos`);

      // 5. Distribuir valores para os filhos
      const childrenUpdated: Array<{ id: string; label: string; newValue: string }> = [];

      for (const child of childrenFields) {
        // Verificar se o filho já tem valor
        const existingValue = await db
          .select()
          .from(manualFieldValues)
          .where(eq(manualFieldValues.fieldId, child.id))
          .limit(1);

        const newValue = valuePerChild.toString();

        if (existingValue.length > 0) {
          // Atualizar valor existente
          await db
            .update(manualFieldValues)
            .set({ value: newValue, updatedAt: new Date() })
            .where(eq(manualFieldValues.id, existingValue[0].id));
          
          console.log(`   ✏️  Atualizado: ${child.label} → ${newValue}`);
        } else {
          // Criar novo valor
          await db
            .insert(manualFieldValues)
            .values({
              fieldId: child.id,
              value: newValue,
            });
          
          console.log(`   ✅ Criado: ${child.label} → ${newValue}`);
        }

        childrenUpdated.push({
          id: child.id,
          label: child.label,
          newValue,
        });
        totalChildrenUpdated++;
      }

      // 6. Remover o valor do campo CALCULATED
      await db
        .delete(manualFieldValues)
        .where(eq(manualFieldValues.id, valueId));

      console.log(`   🗑️  Valor removido do campo CALCULATED (agora calculará automaticamente)`);

      // 7. Registrar log
      logs.push({
        periodId,
        month,
        year,
        calculatedFieldId: fieldId,
        calculatedFieldLabel: fieldLabel,
        originalValue: value,
        childrenCount: childrenFields.length,
        valuePerChild: valuePerChild.toString(),
        childrenUpdated,
      });

      totalCalculatedProcessed++;
    }

    // 8. Exibir resumo
    console.log("\n" + "=".repeat(80));
    console.log("✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!");
    console.log("=".repeat(80));
    console.log(`📊 Campos CALCULATED processados: ${totalCalculatedProcessed}`);
    console.log(`👶 Campos MONEY atualizados/criados: ${totalChildrenUpdated}`);
    console.log(`📁 Períodos afetados: ${new Set(logs.map(l => l.periodId)).size}`);
    
    // 9. Salvar logs detalhados
    console.log("\n📋 LOGS DETALHADOS:");
    console.log("=".repeat(80));
    
    for (const log of logs) {
      console.log(`\n[${log.month}/${log.year}] ${log.calculatedFieldLabel}`);
      console.log(`  Valor original: ${log.originalValue} centavos`);
      console.log(`  Distribuído para ${log.childrenCount} filhos (${log.valuePerChild} cada):`);
      
      for (const child of log.childrenUpdated) {
        console.log(`    - ${child.label}: ${child.newValue}`);
      }
    }

    console.log("\n" + "=".repeat(80));
    console.log("🎉 Dados históricos migrados com sucesso!");
    console.log("🔄 Campos CALCULATED agora calculam automaticamente a soma dos filhos");
    console.log("=".repeat(80) + "\n");

  } catch (error) {
    console.error("\n❌ ERRO durante a migração:", error);
    throw error;
  }
}

// Executar migração
migrateCalculatedToMoney()
  .then(() => {
    console.log("\n✅ Script finalizado com sucesso!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script finalizado com erro:", error);
    process.exit(1);
  });
