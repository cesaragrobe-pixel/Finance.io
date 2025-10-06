import { db } from "./db";
import { 
  branches, 
  manualEntryPeriods, 
  manualForms, 
  manualFields, 
  manualFieldValues,
  type InsertBranch,
  type InsertManualEntryPeriod,
  type InsertManualForm,
  type InsertManualField,
  type InsertManualFieldValue
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519"; // Empresa Teste 2 (Manufacturing)
const USER_ID = "5288df09-e206-46f6-b28d-d1867cda4262"; // maria@teste2.com

// 8 Centros de Custo
const COST_CENTERS = [
  { name: "Financeiro", code: "FIN" },
  { name: "Comercial", code: "COM" },
  { name: "Produção", code: "PROD" },
  { name: "Logística", code: "LOG" },
  { name: "Estoque", code: "EST" },
  { name: "Compras", code: "COMP" },
  { name: "Gerência", code: "GER" },
  { name: "Pátio", code: "PAT" }
];

// 5 Categorias de Produtos
const PRODUCT_CATEGORIES = {
  massas: { name: "Massas", avgPrice: 850, margin: 0.47 },
  molhos: { name: "Molhos", avgPrice: 1200, margin: 0.47 },
  temperos: { name: "Temperos", avgPrice: 650, margin: 0.47 },
  conservas: { name: "Conservas", avgPrice: 950, margin: 0.47 },
  graos: { name: "Grãos", avgPrice: 720, margin: 0.47 }
};

// Tipos de despesas com rateio por centro de custo (%)
const EXPENSE_TYPES = {
  salarios: {
    name: "Salários",
    distribution: { FIN: 12, COM: 18, PROD: 35, LOG: 8, EST: 7, COMP: 6, GER: 10, PAT: 4 }
  },
  aluguel: {
    name: "Aluguel",
    distribution: { FIN: 10, COM: 15, PROD: 40, LOG: 10, EST: 10, COMP: 5, GER: 5, PAT: 5 }
  },
  energia: {
    name: "Energia Elétrica",
    distribution: { FIN: 5, COM: 5, PROD: 60, LOG: 8, EST: 8, COMP: 2, GER: 7, PAT: 5 }
  },
  agua: {
    name: "Água",
    distribution: { FIN: 5, COM: 5, PROD: 70, LOG: 5, EST: 5, COMP: 2, GER: 5, PAT: 3 }
  },
  manutencao: {
    name: "Manutenção",
    distribution: { FIN: 0, COM: 0, PROD: 70, LOG: 10, EST: 10, COMP: 0, GER: 5, PAT: 5 }
  },
  telefoneInternet: {
    name: "Telefone/Internet",
    distribution: { FIN: 15, COM: 30, PROD: 10, LOG: 10, EST: 5, COMP: 15, GER: 10, PAT: 5 }
  },
  materialEscritorio: {
    name: "Material de Escritório",
    distribution: { FIN: 15, COM: 20, PROD: 5, LOG: 10, EST: 10, COMP: 15, GER: 20, PAT: 5 }
  },
  marketing: {
    name: "Marketing e Publicidade",
    distribution: { FIN: 0, COM: 90, PROD: 0, LOG: 0, EST: 0, COMP: 0, GER: 10, PAT: 0 }
  },
  contabilidade: {
    name: "Contabilidade",
    distribution: { FIN: 80, COM: 0, PROD: 0, LOG: 0, EST: 0, COMP: 0, GER: 20, PAT: 0 }
  },
  seguranca: {
    name: "Segurança",
    distribution: { FIN: 10, COM: 10, PROD: 30, LOG: 15, EST: 20, COMP: 5, GER: 5, PAT: 5 }
  }
};

// Gerar valor com variação controlada
function applyVariation(baseValue: number): number {
  const rand = Math.random();
  let variation: number;
  
  if (rand < 0.70) { // 70% - variação pequena (±3% a ±8%)
    const pct = (Math.random() * 5 + 3) / 100; // 3% a 8%
    variation = Math.random() < 0.5 ? -pct : pct;
  } else if (rand < 0.90) { // 20% - variação média (±10% a ±15%)
    const pct = (Math.random() * 5 + 10) / 100; // 10% a 15%
    variation = Math.random() < 0.5 ? -pct : pct;
  } else { // 10% - variação expressiva (±20% a ±30%)
    const pct = (Math.random() * 10 + 20) / 100; // 20% a 30%
    variation = Math.random() < 0.5 ? -pct : pct;
  }
  
  return Math.round(baseValue * (1 + variation));
}

// Calcular tendência de crescimento ao longo de 60 meses (50% a 150% = crescimento de 1.5x a 2.5x)
function applyGrowthTrend(baseValue: number, monthIndex: number, totalMonths: number): number {
  const minGrowth = 1.5; // 50% de crescimento
  const maxGrowth = 2.5; // 150% de crescimento
  const targetGrowth = minGrowth + Math.random() * (maxGrowth - minGrowth);
  
  const progress = monthIndex / totalMonths;
  const growthFactor = 1 + (targetGrowth - 1) * progress;
  
  return Math.round(baseValue * growthFactor);
}

// Distribuir valor total entre centros de custo segundo percentuais
function distributeToCostCenters(totalValue: number, distribution: Record<string, number>) {
  const result: Record<string, string> = {};
  
  for (const [code, percentage] of Object.entries(distribution)) {
    const value = Math.round((totalValue * percentage) / 100);
    result[code] = value.toString();
  }
  
  return result;
}

async function seedHistoricalData() {
  console.log("🌱 Iniciando geração de dados históricos para HiAto...\n");
  
  // 1. Criar filial HiAto
  console.log("📍 Criando filial HiAto...");
  const [branch] = await db.insert(branches).values({
    tenantId: TENANT_ID,
    name: "HiAto - Indústria Alimentícia",
    isActive: true
  }).returning();
  console.log(`✅ Filial criada: ${branch.name} (${branch.id})\n`);
  
  // 2. Valores base iniciais (primeiro mês)
  const baseMonthlyRevenue = 150000; // R$ 150k inicial (varia entre 100k-300k)
  const contributionMargin = 0.47; // 47%
  const fixedExpensesRate = 0.28; // 28% da receita
  const cmvRate = 0.33; // 33% da receita
  const commissionRate = 0.05; // 5% da receita
  const taxRate = 0.15; // 15% da receita
  
  // 3. Gerar 60 meses de dados (5 anos)
  const startMonth = 1;
  const startYear = 2020;
  const totalMonths = 60;
  
  for (let i = 0; i < totalMonths; i++) {
    const month = ((startMonth - 1 + i) % 12) + 1;
    const year = startYear + Math.floor((startMonth - 1 + i) / 12);
    
    console.log(`📅 Gerando dados para ${month.toString().padStart(2, '0')}/${year}...`);
    
    // Aplicar crescimento + variação
    const monthRevenue = applyVariation(applyGrowthTrend(baseMonthlyRevenue, i, totalMonths));
    
    // Calcular valores proporcionais
    const cmv = Math.round(monthRevenue * cmvRate);
    const commission = Math.round(monthRevenue * commissionRate);
    const taxes = Math.round(monthRevenue * taxRate);
    const fixedExpenses = Math.round(monthRevenue * fixedExpensesRate);
    
    // Criar período
    const [period] = await db.insert(manualEntryPeriods).values({
      branchId: branch.id,
      month,
      year,
      currency: "BRL"
    }).returning();
    
    // Criar formulário
    const [form] = await db.insert(manualForms).values({
      periodId: period.id,
      status: "SUBMITTED",
      submittedBy: USER_ID,
      submittedAt: new Date()
    }).returning();
    
    // === ABA VENDAS ===
    const salesFields = await createSalesFields(form.id, monthRevenue, commission, taxes);
    
    // === ABA CUSTOS VARIÁVEIS ===
    const cmvFields = await createCMVFields(form.id, cmv);
    
    // === ABA DESPESAS ===
    const expenseFields = await createExpenseFields(form.id, fixedExpenses);
    
    // === ABAS OPERACIONAIS (valores básicos) ===
    await createOperationalFields(form.id, monthRevenue, i);
    
    console.log(`   ✅ Receita: R$ ${(monthRevenue / 100).toFixed(2)} | CMV: R$ ${(cmv / 100).toFixed(2)} | Despesas: R$ ${(fixedExpenses / 100).toFixed(2)}`);
  }
  
  console.log("\n🎉 Dados históricos gerados com sucesso!");
  console.log(`📊 Total: ${totalMonths} meses de ${startMonth}/${startYear} até ${((startMonth - 1 + totalMonths - 1) % 12) + 1}/${startYear + Math.floor((startMonth - 1 + totalMonths - 1) / 12)}`);
}

async function createSalesFields(formId: string, revenue: number, commission: number, taxes: number) {
  // Total de vendas
  const totalSalesField = await db.insert(manualFields).values({
    formId,
    tabName: "VENDAS",
    fieldKey: "vendas_total",
    label: "Total de Vendas",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: totalSalesField[0].id,
    value: revenue.toString(),
    valueType: "MONEY"
  });
  
  // Produtos por categoria (distribuir receita)
  const categories = Object.entries(PRODUCT_CATEGORIES);
  let remaining = revenue;
  
  for (let i = 0; i < categories.length; i++) {
    const [key, cat] = categories[i];
    const isLast = i === categories.length - 1;
    const categoryRevenue = isLast ? remaining : Math.round(revenue * (0.15 + Math.random() * 0.10)); // 15-25% cada
    remaining -= categoryRevenue;
    
    const catField = await db.insert(manualFields).values({
      formId,
      tabName: "VENDAS",
      fieldKey: `vendas_${key}`,
      label: cat.name,
      fieldType: "MONEY",
      displayOrder: i + 1,
      isUserCreated: false
    }).returning();
    
    await db.insert(manualFieldValues).values({
      fieldId: catField[0].id,
      value: categoryRevenue.toString(),
      valueType: "MONEY"
    });
  }
  
  // Comissões
  const commField = await db.insert(manualFields).values({
    formId,
    tabName: "VENDAS",
    fieldKey: "vendas_comissoes",
    label: "Comissões sobre Vendas",
    fieldType: "MONEY",
    displayOrder: 10,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: commField[0].id,
    value: commission.toString(),
    valueType: "MONEY"
  });
  
  // Impostos
  const taxField = await db.insert(manualFields).values({
    formId,
    tabName: "VENDAS",
    fieldKey: "vendas_impostos",
    label: "Impostos sobre Vendas",
    fieldType: "MONEY",
    displayOrder: 11,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: taxField[0].id,
    value: taxes.toString(),
    valueType: "MONEY"
  });
}

async function createCMVFields(formId: string, cmv: number) {
  // CMV Total
  const cmvField = await db.insert(manualFields).values({
    formId,
    tabName: "CUSTOS_VARIAVEIS",
    fieldKey: "cmv_total",
    label: "Custo das Mercadorias Vendidas (CMV)",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: cmvField[0].id,
    value: cmv.toString(),
    valueType: "MONEY"
  });
  
  // Matéria-prima (70% do CMV)
  const mpField = await db.insert(manualFields).values({
    formId,
    tabName: "CUSTOS_VARIAVEIS",
    fieldKey: "cmv_materia_prima",
    label: "Matéria-Prima",
    fieldType: "MONEY",
    displayOrder: 1,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: mpField[0].id,
    value: Math.round(cmv * 0.7).toString(),
    valueType: "MONEY"
  });
  
  // Embalagens (20% do CMV)
  const embField = await db.insert(manualFields).values({
    formId,
    tabName: "CUSTOS_VARIAVEIS",
    fieldKey: "cmv_embalagens",
    label: "Embalagens",
    fieldType: "MONEY",
    displayOrder: 2,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: embField[0].id,
    value: Math.round(cmv * 0.2).toString(),
    valueType: "MONEY"
  });
  
  // Outros custos variáveis (10% do CMV)
  const outrosField = await db.insert(manualFields).values({
    formId,
    tabName: "CUSTOS_VARIAVEIS",
    fieldKey: "cmv_outros",
    label: "Outros Custos Variáveis",
    fieldType: "MONEY",
    displayOrder: 3,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: outrosField[0].id,
    value: Math.round(cmv * 0.1).toString(),
    valueType: "MONEY"
  });
}

async function createExpenseFields(formId: string, totalExpenses: number) {
  // Criar despesas com rateio por centro de custo
  const expenseEntries = Object.entries(EXPENSE_TYPES);
  let remaining = totalExpenses;
  
  for (let i = 0; i < expenseEntries.length; i++) {
    const [key, expense] = expenseEntries[i];
    const isLast = i === expenseEntries.length - 1;
    
    // Distribuir despesas (valores variados, mas soma = totalExpenses)
    const expenseValue = isLast ? remaining : Math.round(totalExpenses * (0.05 + Math.random() * 0.15)); // 5-20% cada
    remaining -= expenseValue;
    
    // Calcular rateio por centro de custo
    const costCenterDistribution = distributeToCostCenters(expenseValue, expense.distribution);
    
    // Criar campo de despesa com metadata contendo rateio
    const expField = await db.insert(manualFields).values({
      formId,
      tabName: "DESPESAS",
      fieldKey: `despesa_${key}`,
      label: expense.name,
      fieldType: "MONEY",
      displayOrder: i,
      isUserCreated: false,
      metadata: JSON.stringify({ costCenterDistribution })
    }).returning();
    
    // Valor total da despesa
    await db.insert(manualFieldValues).values({
      fieldId: expField[0].id,
      value: expenseValue.toString(),
      valueType: "MONEY"
    });
  }
}

async function createOperationalFields(formId: string, revenue: number, monthIndex: number) {
  // === CAIXA/BANCOS ===
  const cashBalance = Math.round(revenue * (0.15 + Math.random() * 0.10)); // 15-25% da receita
  
  const cashField = await db.insert(manualFields).values({
    formId,
    tabName: "CAIXA_BANCOS",
    fieldKey: "caixa_saldo",
    label: "Saldo em Caixa",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: cashField[0].id,
    value: cashBalance.toString(),
    valueType: "MONEY"
  });
  
  // === CONTAS A RECEBER ===
  const receivables = Math.round(revenue * (0.20 + Math.random() * 0.15)); // 20-35% da receita
  
  const recField = await db.insert(manualFields).values({
    formId,
    tabName: "CONTAS_RECEBER",
    fieldKey: "receber_total",
    label: "Total a Receber",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: recField[0].id,
    value: receivables.toString(),
    valueType: "MONEY"
  });
  
  // === CONTAS A PAGAR ===
  const payables = Math.round(revenue * (0.15 + Math.random() * 0.10)); // 15-25% da receita
  
  const payField = await db.insert(manualFields).values({
    formId,
    tabName: "CONTAS_PAGAR",
    fieldKey: "pagar_total",
    label: "Total a Pagar",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: payField[0].id,
    value: payables.toString(),
    valueType: "MONEY"
  });
  
  // === ESTOQUES ===
  const inventory = Math.round(revenue * (0.25 + Math.random() * 0.15)); // 25-40% da receita
  
  const invField = await db.insert(manualFields).values({
    formId,
    tabName: "ESTOQUES",
    fieldKey: "estoque_total",
    label: "Estoque Total",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: invField[0].id,
    value: inventory.toString(),
    valueType: "MONEY"
  });
  
  // === IMOBILIZADO ===
  const fixedAssets = Math.round(500000 + monthIndex * 8000); // Cresce gradualmente
  
  const assetsField = await db.insert(manualFields).values({
    formId,
    tabName: "IMOBILIZADO",
    fieldKey: "imobilizado_total",
    label: "Imobilizado Total",
    fieldType: "MONEY",
    displayOrder: 0,
    isUserCreated: false
  }).returning();
  
  await db.insert(manualFieldValues).values({
    fieldId: assetsField[0].id,
    value: fixedAssets.toString(),
    valueType: "MONEY"
  });
}

// Executar
seedHistoricalData()
  .then(() => {
    console.log("\n✨ Script concluído!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro ao gerar dados:", error);
    process.exit(1);
  });
