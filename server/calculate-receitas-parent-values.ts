import { db } from './db';
import { manualEntryPeriods, manualForms, manualFields, manualFieldValues } from "@shared/schema";
import { eq, and } from "drizzle-orm";

const BRANCH_ID = "b70f1afe-a999-4a43-8d06-e3626ec3f598";

async function calculateReceitasParentValues() {
  console.log("🧮 Calculando valores dos campos pais em Receitas...\n");

  try {
    const periods = await db
      .select()
      .from(manualEntryPeriods)
      .where(eq(manualEntryPeriods.branchId, BRANCH_ID))
      .orderBy(manualEntryPeriods.year, manualEntryPeriods.month);

    console.log(`📊 Processando ${periods.length} períodos...\n`);

    let totalCalculados = 0;

    for (const period of periods) {
      const periodLabel = `${period.month?.toString().padStart(2, '0')}/${period.year}`;

      const forms = await db
        .select()
        .from(manualForms)
        .where(eq(manualForms.periodId, period.id))
        .limit(1);

      if (forms.length === 0) continue;

      const formId = forms[0].id;

      // Buscar "Receitas de Vendas"
      const receitasVendasFields = await db
        .select()
        .from(manualFields)
        .where(
          and(
            eq(manualFields.formId, formId),
            eq(manualFields.label, "Receitas de Vendas")
          )
        )
        .limit(1);

      if (receitasVendasFields.length === 0) continue;

      const receitasVendasId = receitasVendasFields[0].id;

      // Buscar categorias filhas
      const categories = await db
        .select()
        .from(manualFields)
        .where(eq(manualFields.parentFieldId, receitasVendasId));

      // Para cada categoria, somar os produtos
      for (const category of categories) {
        const products = await db
          .select()
          .from(manualFields)
          .where(eq(manualFields.parentFieldId, category.id));

        let categoryTotal = 0;

        for (const product of products) {
          const values = await db
            .select()
            .from(manualFieldValues)
            .where(eq(manualFieldValues.fieldId, product.id))
            .limit(1);

          if (values.length > 0) {
            const value = parseFloat(values[0].value || "0");
            categoryTotal += value;
          }
        }

        // Inserir ou atualizar valor da categoria
        const existingCategoryValue = await db
          .select()
          .from(manualFieldValues)
          .where(eq(manualFieldValues.fieldId, category.id))
          .limit(1);

        if (existingCategoryValue.length > 0) {
          await db
            .update(manualFieldValues)
            .set({ value: categoryTotal.toFixed(2) })
            .where(eq(manualFieldValues.id, existingCategoryValue[0].id));
        } else {
          await db.insert(manualFieldValues).values({
            fieldId: category.id,
            value: categoryTotal.toFixed(2),
            valueType: "MONEY",
          });
        }
        totalCalculados++;
      }

      // Somar categorias para "Receitas de Vendas"
      let receitasVendasTotal = 0;

      for (const category of categories) {
        const categoryValues = await db
          .select()
          .from(manualFieldValues)
          .where(eq(manualFieldValues.fieldId, category.id))
          .limit(1);

        if (categoryValues.length > 0) {
          receitasVendasTotal += parseFloat(categoryValues[0].value || "0");
        }
      }

      // Inserir ou atualizar valor de "Receitas de Vendas"
      const existingReceitasValue = await db
        .select()
        .from(manualFieldValues)
        .where(eq(manualFieldValues.fieldId, receitasVendasId))
        .limit(1);

      if (existingReceitasValue.length > 0) {
        await db
          .update(manualFieldValues)
          .set({ value: receitasVendasTotal.toFixed(2) })
          .where(eq(manualFieldValues.id, existingReceitasValue[0].id));
      } else {
        await db.insert(manualFieldValues).values({
          fieldId: receitasVendasId,
          value: receitasVendasTotal.toFixed(2),
          valueType: "MONEY",
        });
      }
      totalCalculados++;

      if (period.month === 1 && period.year === 2024) {
        console.log(`✅ ${periodLabel}: R$ ${receitasVendasTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
      }
    }

    console.log(`\n📊 Resumo:`);
    console.log(`   - ${totalCalculados} valores calculados`);
    console.log(`   - Hierarquia: Produtos → Categorias → Receitas de Vendas\n`);
    console.log("✅ Cálculos concluídos!\n");

  } catch (error) {
    console.error("❌ Erro:", error);
    throw error;
  }
}

calculateReceitasParentValues()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
