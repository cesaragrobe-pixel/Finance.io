import { db } from "./db";
import { 
  manualEntryPeriods, 
  manualForms, 
  manualFields, 
  manualFieldValues
} from "@shared/schema";
import { eq, and, isNotNull } from "drizzle-orm";

const BRANCH_ID = "b70f1afe-a999-4a43-8d06-e3626ec3f598"; // Filial HiAto

// Proporções realistas para distribuição (baseado em negócio de panificação)
const PROPORTIONS = {
  // 3 filhos: padrão padaria (best-seller, médio, menor)
  3: [0.45, 0.35, 0.20],
  // 2 filhos: 60/40
  2: [0.60, 0.40],
  // 4 filhos: distribuição gradual
  4: [0.35, 0.30, 0.20, 0.15],
  // 5 filhos: distribuição gradual
  5: [0.30, 0.25, 0.20, 0.15, 0.10],
  // Fallback: divisão igual
  default: (n: number) => Array(n).fill(1 / n)
};

function getProportions(numChildren: number): number[] {
  if (PROPORTIONS[numChildren as keyof typeof PROPORTIONS]) {
    return PROPORTIONS[numChildren as keyof typeof PROPORTIONS] as number[];
  }
  return PROPORTIONS.default(numChildren);
}

async function migrateCalculatedToChildren() {
  console.log("🔄 Iniciando migração inteligente CALCULATED → MONEY...\n");
  
  // Buscar todos os períodos da HiAto
  const periods = await db
    .select()
    .from(manualEntryPeriods)
    .where(eq(manualEntryPeriods.branchId, BRANCH_ID))
    .orderBy(manualEntryPeriods.year, manualEntryPeriods.month);
  
  console.log(`📊 Encontrados ${periods.length} períodos para processar\n`);
  
  let totalCalculatedProcessed = 0;
  let totalMoneyCreated = 0;
  
  for (const period of periods) {
    console.log(`📅 Processando ${period.month.toString().padStart(2, '0')}/${period.year}...`);
    
    // Buscar formulário do período
    const [form] = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.periodId, period.id))
      .limit(1);
    
    if (!form) {
      console.log(`   ⚠️  Formulário não encontrado`);
      continue;
    }
    
    // Buscar TODOS os campos CALCULATED com valores
    const calculatedFieldsWithValues = await db
      .select({
        field: manualFields,
        value: manualFieldValues
      })
      .from(manualFields)
      .innerJoin(manualFieldValues, eq(manualFieldValues.fieldId, manualFields.id))
      .where(and(
        eq(manualFields.formId, form.id),
        eq(manualFields.fieldType, "CALCULATED"),
        isNotNull(manualFieldValues.value)
      ));
    
    if (calculatedFieldsWithValues.length === 0) {
      console.log(`   ℹ️  Nenhum campo CALCULATED com valor`);
      continue;
    }
    
    // Para cada CALCULATED com valor
    for (const { field, value } of calculatedFieldsWithValues) {
      const totalValue = parseInt(value.value);
      
      // Buscar filhos MONEY deste CALCULATED
      const moneyChildren = await db
        .select()
        .from(manualFields)
        .where(and(
          eq(manualFields.formId, form.id),
          eq(manualFields.parentFieldId, field.id),
          eq(manualFields.fieldType, "MONEY")
        ))
        .orderBy(manualFields.displayOrder);
      
      if (moneyChildren.length === 0) {
        console.log(`   ⚠️  Campo "${field.label}" não tem filhos MONEY`);
        continue;
      }
      
      // Distribuir valor entre filhos
      const proportions = getProportions(moneyChildren.length);
      let remainingValue = totalValue;
      const childValues: { fieldId: string; value: number }[] = [];
      
      for (let i = 0; i < moneyChildren.length; i++) {
        const child = moneyChildren[i];
        const isLast = i === moneyChildren.length - 1;
        
        let childValue: number;
        if (isLast) {
          // Último filho recebe o resto (garante soma exata)
          childValue = remainingValue;
        } else {
          childValue = Math.round(totalValue * proportions[i]);
          remainingValue -= childValue;
        }
        
        childValues.push({ fieldId: child.id, value: childValue });
      }
      
      // Validar que soma = valor original
      const sum = childValues.reduce((acc, cv) => acc + cv.value, 0);
      if (sum !== totalValue) {
        console.log(`   ❌ ERRO: Soma (${sum}) ≠ Total (${totalValue}) para "${field.label}"`);
        continue;
      }
      
      // Criar valores para os filhos MONEY
      for (const { fieldId, value: childValue } of childValues) {
        await db.insert(manualFieldValues).values({
          fieldId: fieldId,
          value: childValue.toString(),
          valueType: "MONEY"
        });
        totalMoneyCreated++;
      }
      
      // Deletar valor do CALCULATED (agora ele vai calcular automaticamente)
      await db.delete(manualFieldValues).where(eq(manualFieldValues.id, value.id));
      
      totalCalculatedProcessed++;
      console.log(`   ✅ "${field.label}": R$ ${(totalValue / 100).toFixed(2)} → ${moneyChildren.length} filhos`);
    }
  }
  
  console.log("\n🎉 Migração concluída com sucesso!");
  console.log(`📈 Estatísticas:`);
  console.log(`   - ${totalCalculatedProcessed} campos CALCULATED processados`);
  console.log(`   - ${totalMoneyCreated} valores MONEY criados`);
}

migrateCalculatedToChildren()
  .then(() => {
    console.log("\n✅ Processo finalizado!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("\n❌ Erro durante migração:", err);
    process.exit(1);
  });
