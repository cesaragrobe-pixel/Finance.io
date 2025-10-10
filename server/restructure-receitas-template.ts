import { db } from './db';
import { templateFields, type TemplateField } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const TEMPLATE_ID = "636ed607-0565-4025-97f6-59d67c76c42c";

async function restructureReceitasTemplate() {
  console.log("🔧 Reestruturando Template Indústria - Aba Receitas (3 níveis)...\n");

  try {
    // PASSO 1: Renomear aba VENDAS → RECEITAS
    console.log("📝 Passo 1: Renomeando aba 'VENDAS' → 'RECEITAS'...");
    await db
      .update(templateFields)
      .set({ tab: "RECEITAS" })
      .where(
        and(
          eq(templateFields.templateId, TEMPLATE_ID),
          eq(templateFields.tab, "VENDAS")
        )
      );
    console.log("✅ Aba renomeada com sucesso!\n");

    // PASSO 2: Buscar categorias existentes (atuais pais)
    console.log("🔍 Passo 2: Buscando categorias existentes...");
    const currentParents = await db
      .select()
      .from(templateFields)
      .where(
        and(
          eq(templateFields.templateId, TEMPLATE_ID),
          eq(templateFields.tab, "RECEITAS"),
          eq(templateFields.parentFieldId, null as any) // Pais atuais
        )
      );

    console.log(`✅ Encontradas ${currentParents.length} categorias:\n`);
    currentParents.forEach((cat: TemplateField) => {
      console.log(`   - ${cat.label} (${cat.id})`);
    });
    console.log("");

    // PASSO 3: Criar novo campo pai "Receitas de Vendas"
    console.log("➕ Passo 3: Criando campo 'Receitas de Vendas' (nível 1)...");
    const receitasVendasId = randomUUID();
    await db.insert(templateFields).values({
      id: receitasVendasId,
      templateId: TEMPLATE_ID,
      label: "Receitas de Vendas",
      fieldType: "COMPOSITE",
      tab: "RECEITAS",
      parentFieldId: null,
      displayOrder: 0, // Primeiro da lista
    });
    console.log(`✅ Campo criado: ${receitasVendasId}\n`);

    // PASSO 4: Criar campo pai "Receitas Não Operacionais"
    console.log("➕ Passo 4: Criando campo 'Receitas Não Operacionais' (nível 1)...");
    const receitasNaoOpId = randomUUID();
    const maxOrder = Math.max(...currentParents.map((p: TemplateField) => p.displayOrder), 0);
    await db.insert(templateFields).values({
      id: receitasNaoOpId,
      templateId: TEMPLATE_ID,
      label: "Receitas Não Operacionais",
      fieldType: "COMPOSITE",
      tab: "RECEITAS",
      parentFieldId: null,
      displayOrder: maxOrder + 1000, // Após todas categorias
    });
    console.log(`✅ Campo criado: ${receitasNaoOpId}\n`);

    // PASSO 5: Reparentar categorias para serem filhas de "Receitas de Vendas"
    console.log("🔗 Passo 5: Reparentando categorias existentes...");
    for (const category of currentParents) {
      await db
        .update(templateFields)
        .set({ parentFieldId: receitasVendasId })
        .where(eq(templateFields.id, category.id));
      console.log(`   ✅ ${category.label} → filho de "Receitas de Vendas"`);
    }
    console.log("");

    // PASSO 6: Validar estrutura final
    console.log("🔍 Passo 6: Validando estrutura hierárquica (3 níveis)...\n");

    // Nível 1 (pais principais)
    const level1 = await db
      .select()
      .from(templateFields)
      .where(
        and(
          eq(templateFields.templateId, TEMPLATE_ID),
          eq(templateFields.tab, "RECEITAS"),
          eq(templateFields.parentFieldId, null as any)
        )
      )
      .orderBy(templateFields.displayOrder);

    console.log("📊 NÍVEL 1 (Pais principais):");
    for (const parent of level1) {
      console.log(`   💰 ${parent.label}`);

      // Nível 2 (categorias)
      const level2 = await db
        .select()
        .from(templateFields)
        .where(
          and(
            eq(templateFields.templateId, TEMPLATE_ID),
            eq(templateFields.parentFieldId, parent.id)
          )
        )
        .orderBy(templateFields.displayOrder);

      for (const category of level2) {
        console.log(`      ├─ 📦 ${category.label}`);

        // Nível 3 (produtos)
        const level3 = await db
          .select()
          .from(templateFields)
          .where(
            and(
              eq(templateFields.templateId, TEMPLATE_ID),
              eq(templateFields.parentFieldId, category.id)
            )
          )
          .orderBy(templateFields.displayOrder);

        for (const product of level3) {
          console.log(`      │   └─ ${product.label}`);
        }
      }
      console.log("");
    }

    console.log("✅ Reestruturação do template concluída com sucesso!\n");
    console.log("📋 Resumo:");
    console.log(`   - Aba: VENDAS → RECEITAS`);
    console.log(`   - Novos campos nível 1: Receitas de Vendas, Receitas Não Operacionais`);
    console.log(`   - ${currentParents.length} categorias reparentadas`);
    console.log(`   - Hierarquia: 3 níveis (pai → categoria → produto)`);

  } catch (error) {
    console.error("❌ Erro na reestruturação:", error);
    throw error;
  }
}

restructureReceitasTemplate()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
