import { db } from "./db";
import { 
  manualEntryPeriods, 
  manualForms, 
  manualFields, 
  manualFieldValues
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

const BRANCH_ID = "b70f1afe-a999-4a43-8d06-e3626ec3f598"; // Filial HiAto original
const USER_ID = "5288df09-e206-46f6-b28d-d1867cda4262"; // maria@teste2.com

// Função para gerar valor com variação controlada
function applyVariation(baseValue: number): number {
  const rand = Math.random();
  let variation: number;
  
  if (rand < 0.70) {
    const pct = (Math.random() * 5 + 3) / 100;
    variation = Math.random() < 0.5 ? -pct : pct;
  } else if (rand < 0.90) {
    const pct = (Math.random() * 5 + 10) / 100;
    variation = Math.random() < 0.5 ? -pct : pct;
  } else {
    const pct = (Math.random() * 10 + 20) / 100;
    variation = Math.random() < 0.5 ? -pct : pct;
  }
  
  return Math.round(baseValue * (1 + variation));
}

// Função para calcular crescimento ao longo do tempo
function applyGrowthTrend(baseValue: number, monthIndex: number, totalMonths: number): number {
  const targetGrowth = 1.79; // Crescimento de 79% em 60 meses (conforme replit.md)
  const progress = monthIndex / totalMonths;
  const growthFactor = 1 + (targetGrowth - 1) * progress;
  return Math.round(baseValue * growthFactor);
}

async function restoreHiatoData() {
  console.log("🔄 Restaurando dados históricos da HiAto...\n");
  
  // Buscar todos os períodos da filial HiAto
  const periods = await db
    .select()
    .from(manualEntryPeriods)
    .where(eq(manualEntryPeriods.branchId, BRANCH_ID))
    .orderBy(manualEntryPeriods.year, manualEntryPeriods.month);
  
  console.log(`📊 Encontrados ${periods.length} períodos para popular\n`);
  
  const baseMonthlyRevenue = 28949552; // R$ 289.495,52 em centavos (primeiro período)
  const totalMonths = 60;
  
  for (let i = 0; i < periods.length; i++) {
    const period = periods[i];
    console.log(`📅 Populando ${period.month.toString().padStart(2, '0')}/${period.year}...`);
    
    // Buscar formulário do período
    const [form] = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.periodId, period.id))
      .limit(1);
    
    if (!form) {
      console.log(`   ⚠️  Formulário não encontrado, pulando...`);
      continue;
    }
    
    // Calcular receita do mês com crescimento
    const monthRevenue = applyVariation(applyGrowthTrend(baseMonthlyRevenue, i, totalMonths));
    
    // Buscar campos CALCULATED da aba RECEITAS
    const receitasFields = await db
      .select()
      .from(manualFields)
      .where(and(
        eq(manualFields.formId, form.id),
        eq(manualFields.tabName, "RECEITAS"),
        eq(manualFields.fieldType, "CALCULATED")
      ));
    
    // Popular campos CALCULATED com valores proporcionais
    let remainingRevenue = monthRevenue;
    
    for (let j = 0; j < receitasFields.length; j++) {
      const field = receitasFields[j];
      const isLast = j === receitasFields.length - 1;
      
      // Distribuir receita proporcionalmente
      let fieldValue: number;
      if (isLast) {
        fieldValue = remainingRevenue;
      } else {
        fieldValue = Math.round(monthRevenue * (0.15 + Math.random() * 0.15)); // 15-30%
        remainingRevenue -= fieldValue;
      }
      
      // Criar valor para o campo CALCULATED
      await db.insert(manualFieldValues).values({
        fieldId: field.id,
        value: fieldValue.toString(),
        valueType: "MONEY"
      });
    }
    
    // Buscar campos CALCULATED da aba DESPESAS
    const despesasFields = await db
      .select()
      .from(manualFields)
      .where(and(
        eq(manualFields.formId, form.id),
        eq(manualFields.tabName, "DESPESAS"),
        eq(manualFields.fieldType, "CALCULATED")
      ));
    
    // Popular despesas (22,74% da receita conforme replit.md)
    const totalExpenses = Math.round(monthRevenue * 0.2274);
    let remainingExpenses = totalExpenses;
    
    for (let j = 0; j < despesasFields.length; j++) {
      const field = despesasFields[j];
      const isLast = j === despesasFields.length - 1;
      
      let fieldValue: number;
      if (isLast) {
        fieldValue = remainingExpenses;
      } else {
        fieldValue = Math.round(totalExpenses * (0.3 + Math.random() * 0.4)); // 30-70%
        remainingExpenses -= fieldValue;
      }
      
      await db.insert(manualFieldValues).values({
        fieldId: field.id,
        value: fieldValue.toString(),
        valueType: "MONEY"
      });
    }
    
    console.log(`   ✅ Receita: R$ ${(monthRevenue / 100).toFixed(2)} | Despesas: R$ ${(totalExpenses / 100).toFixed(2)}`);
  }
  
  console.log("\n✅ Dados restaurados com sucesso!");
}

restoreHiatoData()
  .then(() => {
    console.log("🎉 Processo concluído!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Erro:", err);
    process.exit(1);
  });
