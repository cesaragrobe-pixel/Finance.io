import { db } from "./db";
import { manualFieldValues } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// IDs identificados do sistema HiAto
const PERIOD_ID = "73a853ae-d1b5-4346-859c-d5bc92e9d104"; // Setembro/2024
const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519"; // HiAto

// Mapeamento de campos RECEITAS (obtido do banco)
const FIELDS = {
  // COMPOSITE - pais principais
  receitasVendas: "5df4e370-1db3-411f-b397-b24b358754a3",
  receitasNaoOp: "776b0ac1-905f-4b24-9709-8fc669a0d39e",
  
  // CALCULATED - categorias
  paesESalgados: "11e2f62e-96cf-49af-a0dd-142758802ac8",
  bolosETortas: "5656e221-f1a4-4314-95b5-b3ed80009c3f",
  confeitariaFina: "153d03df-16a5-4312-a562-c17a9b46887d",
  bebidas: "23202dd5-f8d2-4e1c-a795-ffcfc0763035",
  outrosProdutos: "804e07e2-5860-4d5e-a086-64140337a26f",
  
  // MONEY - produtos (filhos de Pães e Salgados)
  paoFrances: "17e4c8d4-7c8f-4ec0-98b6-1f88206ac67e",
  paoDeForma: "73b75214-7b3b-4b70-8c45-4595ebc35a57",
  salgadosFritos: "c83704dc-e2a3-424a-9638-26f4d0ea22c9",
  
  // MONEY - produtos (filhos de Bolos e Tortas)
  boloSimples: "34a792bb-3f21-4fe1-b95e-f02828c804f2",
  boloDecorado: "9b8d020d-bba6-4ce6-adcc-76b43b4f27b8",
  tortas: "f08e175d-4904-489d-8918-c226f1312bf4",
  
  // MONEY - Receitas Não Operacionais
  jurosCobrados: "37e14495-3b6e-4c44-8196-5d53d9309a74",
  multasCobradas: "79f56763-c12b-4f2a-9e0a-04e2b788755a",
  
  // MONEY - Deduções
  devolucoesVendas: "50ec8771-73bf-4d9e-b254-ad36b314c2ad"
};

// Função para converter REAIS para CENTAVOS (string)
function toCents(valueInReais: number): string {
  return Math.round(valueInReais * 100).toString();
}

// Função para salvar valor no banco
async function saveFieldValue(fieldId: string, valueInReais: number) {
  const valueInCents = toCents(valueInReais);
  
  // Deletar valor existente (se houver)
  await db.delete(manualFieldValues)
    .where(eq(manualFieldValues.fieldId, fieldId));
  
  // Inserir novo valor (SEM periodId - a ligação é via fieldId → formId → periodId)
  await db.insert(manualFieldValues).values({
    fieldId,
    value: valueInCents,
    valueType: "MONEY"
  });
  
  console.log(`✓ Campo salvo: R$ ${valueInReais.toFixed(2)} (${valueInCents} centavos)`);
}

async function populateSeptember2024() {
  console.log("🚀 Populando Setembro/2024 - HiAto Panificação");
  console.log("================================================\n");
  
  // === PARÂMETROS (parametros-hiato.md) ===
  const BASE_REVENUE = 150000; // R$ 150.000 (Jan/2020)
  const GROWTH_FACTOR = 2.37; // Mês 57 de 60 com crescimento 2.37x
  const GROSS_REVENUE = BASE_REVENUE * GROWTH_FACTOR; // R$ 355.500
  
  console.log(`📊 Receita Bruta Base: R$ ${GROSS_REVENUE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`);
  
  // === ABA RECEITAS ===
  console.log("📂 ABA RECEITAS");
  console.log("---------------");
  
  // 1. Receitas de Vendas - Categorias (100% da receita bruta)
  const paesESalgados = GROSS_REVENUE * 0.24; // 24%
  const bolosETortas = GROSS_REVENUE * 0.22; // 22%
  const confeitariaFina = GROSS_REVENUE * 0.19; // 19%
  const bebidas = GROSS_REVENUE * 0.18; // 18%
  const outrosProdutos = GROSS_REVENUE * 0.17; // 17%
  
  console.log("\n1️⃣ PÃES E SALGADOS (24%):");
  // Distribuir entre 3 produtos (33% cada)
  await saveFieldValue(FIELDS.paoFrances, paesESalgados * 0.33);
  await saveFieldValue(FIELDS.paoDeForma, paesESalgados * 0.33);
  await saveFieldValue(FIELDS.salgadosFritos, paesESalgados * 0.34); // 0.34 para completar 100%
  
  console.log("\n2️⃣ BOLOS E TORTAS (22%):");
  // Distribuir entre 3 produtos
  await saveFieldValue(FIELDS.boloSimples, bolosETortas * 0.40);
  await saveFieldValue(FIELDS.boloDecorado, bolosETortas * 0.35);
  await saveFieldValue(FIELDS.tortas, bolosETortas * 0.25);
  
  console.log("\n3️⃣ CONFEITARIA FINA (19%):");
  console.log(`   Total categoria: R$ ${confeitariaFina.toFixed(2)}`);
  console.log(`   (Categoria CALCULATED - sem filhos MONEY diretos)`);
  
  console.log("\n4️⃣ BEBIDAS (18%):");
  console.log(`   Total categoria: R$ ${bebidas.toFixed(2)}`);
  console.log(`   (Categoria CALCULATED - sem filhos MONEY diretos)`);
  
  console.log("\n5️⃣ OUTROS PRODUTOS (17%):");
  console.log(`   Total categoria: R$ ${outrosProdutos.toFixed(2)}`);
  console.log(`   (Categoria CALCULATED - sem filhos MONEY diretos)`);
  
  // 2. Deduções de Vendas (dentro de Receitas de Vendas)
  const devolucoes = GROSS_REVENUE * 0.02; // 2%
  
  console.log("\n6️⃣ DEDUÇÕES:");
  await saveFieldValue(FIELDS.devolucoesVendas, devolucoes);
  
  // 3. Receitas Não Operacionais (8% da receita líquida)
  const receitaLiquida = GROSS_REVENUE * 0.80; // 80% após deduções
  const receitasNaoOpTotal = receitaLiquida * 0.08;
  
  console.log("\n7️⃣ RECEITAS NÃO OPERACIONAIS (8% da líquida):");
  await saveFieldValue(FIELDS.jurosCobrados, receitasNaoOpTotal * 0.50); // 50%
  await saveFieldValue(FIELDS.multasCobradas, receitasNaoOpTotal * 0.20); // 20%
  
  // === RESUMO ===
  console.log("\n\n📊 RESUMO SETEMBRO/2024");
  console.log("========================");
  console.log(`Receita Bruta: R$ ${GROSS_REVENUE.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`\nDistribuição de Produtos:`);
  console.log(`- Pães e Salgados: R$ ${paesESalgados.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (24%)`);
  console.log(`- Bolos e Tortas: R$ ${bolosETortas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (22%)`);
  console.log(`- Confeitaria Fina: R$ ${confeitariaFina.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (19%)`);
  console.log(`- Bebidas: R$ ${bebidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (18%)`);
  console.log(`- Outros Produtos: R$ ${outrosProdutos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (17%)`);
  console.log(`\nDeduções: R$ ${devolucoes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (2%)`);
  console.log(`Receitas Não Op.: R$ ${receitasNaoOpTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  
  console.log("\n✅ População concluída!");
  console.log("📍 Agora abra a interface em /manual-entry e selecione Setembro/2024");
}

// Executar
populateSeptember2024()
  .then(() => {
    console.log("\n🎉 Sucesso!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro:", error);
    process.exit(1);
  });
