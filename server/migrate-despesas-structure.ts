import { db } from "./db";
import { manualFields } from "../shared/schema";
import { eq, and } from "drizzle-orm";

/**
 * Script para reestruturar aba DESPESAS:
 * - Criar 2 grupos parent: "Despesas Operacionais" e "Despesas Não Operacionais"
 * - Mover despesas atuais para debaixo de "Despesas Operacionais"
 * - Criar 3 subcampos em "Despesas Não Operacionais": Juros Pagos, Multas Pagas, Outras despesas não operacionais
 */

async function migrateDespesasStructure() {
  try {
    console.log("\n🔄 Iniciando migração da estrutura de Despesas...\n");

    // Tenant HiAto
    const formId = "13ccf56d-32a2-4ad2-b9b3-7a9c53383cf9";

    // 1️⃣ BUSCAR CAMPOS EXISTENTES DE DESPESAS
    const existingDespesas = await db
      .select()
      .from(manualFields)
      .where(
        and(
          eq(manualFields.formId, formId),
          eq(manualFields.tabName, "DESPESAS")
        )
      );

    console.log(`📊 Encontrados ${existingDespesas.length} campos de despesas existentes`);

    // 2️⃣ CRIAR CAMPO PARENT: "Despesas Operacionais"
    console.log("\n📦 Criando parent 'Despesas Operacionais'...");
    const [despesasOperacionais] = await db
      .insert(manualFields)
      .values({
        formId,
        tabName: "DESPESAS",
        fieldKey: "despesas_operacionais_parent",
        label: "Despesas Operacionais",
        fieldType: "PARENT",
        parentFieldId: null,
        displayOrder: 1,
        isUserCreated: false,
        isActive: true,
      })
      .returning();

    console.log(`✅ Parent 'Despesas Operacionais' criado: ${despesasOperacionais.id}`);

    // 3️⃣ MOVER DESPESAS EXISTENTES PARA DEBAIXO DE "Despesas Operacionais"
    console.log("\n🔗 Movendo despesas existentes para 'Despesas Operacionais'...");
    
    for (let i = 0; i < existingDespesas.length; i++) {
      const despesa = existingDespesas[i];
      await db
        .update(manualFields)
        .set({
          parentFieldId: despesasOperacionais.id,
          displayOrder: i + 1,
        })
        .where(eq(manualFields.id, despesa.id));
      
      console.log(`  ✓ ${despesa.label} → filho de 'Despesas Operacionais' (ordem ${i + 1})`);
    }

    // 4️⃣ CRIAR CAMPO PARENT: "Despesas Não Operacionais"
    console.log("\n📦 Criando parent 'Despesas Não Operacionais'...");
    const [despesasNaoOperacionais] = await db
      .insert(manualFields)
      .values({
        formId,
        tabName: "DESPESAS",
        fieldKey: "despesas_nao_operacionais_parent",
        label: "Despesas Não Operacionais",
        fieldType: "PARENT",
        parentFieldId: null,
        displayOrder: 2,
        isUserCreated: false,
        isActive: true,
      })
      .returning();

    console.log(`✅ Parent 'Despesas Não Operacionais' criado: ${despesasNaoOperacionais.id}`);

    // 5️⃣ CRIAR SUBCAMPOS DE "Despesas Não Operacionais"
    console.log("\n💰 Criando subcampos de 'Despesas Não Operacionais'...");
    
    const subcampos = [
      { label: "Juros Pagos", order: 1 },
      { label: "Multas Pagas", order: 2 },
      { label: "Outras despesas não operacionais", order: 3 },
    ];

    for (const subcampo of subcampos) {
      await db.insert(manualFields).values({
        formId,
        tabName: "DESPESAS",
        fieldKey: `despesas_nao_op_${subcampo.label.toLowerCase().replace(/\s+/g, "_")}`,
        label: subcampo.label,
        fieldType: "MONEY",
        parentFieldId: despesasNaoOperacionais.id,
        displayOrder: subcampo.order,
        isUserCreated: false,
        isActive: true,
      });
      
      console.log(`  ✓ ${subcampo.label} criado (ordem ${subcampo.order})`);
    }

    console.log("\n✅ Migração concluída com sucesso!");
    console.log("\n📊 Estrutura final:");
    console.log("  📂 Despesas Operacionais (parent)");
    console.log(`     └─ ${existingDespesas.length} despesas existentes`);
    console.log("  📂 Despesas Não Operacionais (parent)");
    console.log("     ├─ Juros Pagos");
    console.log("     ├─ Multas Pagas");
    console.log("     └─ Outras despesas não operacionais");

  } catch (error) {
    console.error("\n❌ Erro na migração:", error);
    throw error;
  }
}

// Executar
migrateDespesasStructure()
  .then(() => {
    console.log("\n🎉 Script finalizado!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Falha na execução:", error);
    process.exit(1);
  });
