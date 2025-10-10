import { db } from './db';
import { templateFields } from "@shared/schema";
import { eq, and, isNull } from "drizzle-orm";

const TEMPLATE_ID = "636ed607-0565-4025-97f6-59d67c76c42c";
const RECEITAS_VENDAS_ID = "886cfc65-09b5-4796-8bf2-9e057a1d8dfe"; // Criado no script anterior

async function fixReceitasHierarchy() {
  console.log("🔧 Corrigindo hierarquia de Receitas...\n");

  try {
    // Buscar categorias órfãs (sem pai) que não são os dois novos pais principais
    console.log("🔍 Buscando categorias órfãs...");
    const orphanCategories = await db
      .select()
      .from(templateFields)
      .where(
        and(
          eq(templateFields.templateId, TEMPLATE_ID),
          eq(templateFields.tab, "RECEITAS"),
          isNull(templateFields.parentFieldId)
        )
      );

    // Filtrar para remover os dois pais principais
    const categoriesToReparent = orphanCategories.filter(
      cat => cat.label !== "Receitas de Vendas" && cat.label !== "Receitas Não Operacionais"
    );

    console.log(`✅ Encontradas ${categoriesToReparent.length} categorias para reparentar:\n`);
    categoriesToReparent.forEach(cat => {
      console.log(`   - ${cat.label} (${cat.id})`);
    });
    console.log("");

    // Reparentar para "Receitas de Vendas"
    console.log("🔗 Reparentando categorias...");
    for (const category of categoriesToReparent) {
      await db
        .update(templateFields)
        .set({ parentFieldId: RECEITAS_VENDAS_ID })
        .where(eq(templateFields.id, category.id));
      console.log(`   ✅ ${category.label} → filho de "Receitas de Vendas"`);
    }
    console.log("");

    // Validar estrutura final
    console.log("🔍 Validando estrutura final (3 níveis)...\n");

    const receitasVendas = await db
      .select()
      .from(templateFields)
      .where(eq(templateFields.id, RECEITAS_VENDAS_ID))
      .limit(1);

    if (receitasVendas.length > 0) {
      console.log(`💰 ${receitasVendas[0].label}`);

      // Buscar categorias filhas
      const categories = await db
        .select()
        .from(templateFields)
        .where(eq(templateFields.parentFieldId, RECEITAS_VENDAS_ID))
        .orderBy(templateFields.displayOrder);

      for (const category of categories) {
        console.log(`   ├─ 📦 ${category.label}`);

        // Buscar produtos
        const products = await db
          .select()
          .from(templateFields)
          .where(eq(templateFields.parentFieldId, category.id))
          .orderBy(templateFields.displayOrder);

        for (const product of products) {
          console.log(`   │   └─ ${product.label}`);
        }
      }
    }

    console.log("\n✅ Hierarquia corrigida com sucesso!");

  } catch (error) {
    console.error("❌ Erro:", error);
    throw error;
  }
}

fixReceitasHierarchy()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
