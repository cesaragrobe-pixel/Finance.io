import { db } from './db';
import { manualEntryPeriods, manualForms, manualFields, manualFieldValues } from "@shared/schema";
import { eq, and, isNull } from "drizzle-orm";
import { randomUUID } from "crypto";

const BRANCH_ID = "b70f1afe-a999-4a43-8d06-e3626ec3f598"; // HiAto branch

async function applyReceitasStructureToPeriods() {
  console.log("🔧 Aplicando estrutura Receitas aos 60 períodos da HiAto...\n");

  try {
    // PASSO 1: Buscar todos os períodos da branch HiAto
    console.log("🔍 Passo 1: Buscando períodos da branch HiAto...");
    const periods = await db
      .select()
      .from(manualEntryPeriods)
      .where(eq(manualEntryPeriods.branchId, BRANCH_ID))
      .orderBy(manualEntryPeriods.year, manualEntryPeriods.month);

    console.log(`✅ Encontrados ${periods.length} períodos\n`);

    let periodosProcessados = 0;
    let camposRenomeados = 0;
    let camposPaisCriados = 0;
    let categoriasReparentadas = 0;

    for (const period of periods) {
      const periodLabel = `${period.month?.toString().padStart(2, '0')}/${period.year}`;
      console.log(`📅 Processando ${periodLabel}...`);

      // Buscar form do período
      const forms = await db
        .select()
        .from(manualForms)
        .where(eq(manualForms.periodId, period.id))
        .limit(1);

      if (forms.length === 0) {
        console.log(`   ⚠️  Sem form, pulando...`);
        continue;
      }

      const formId = forms[0].id;

      // PASSO 2: Renomear tabName VENDAS → RECEITAS
      const updatedFields = await db
        .update(manualFields)
        .set({ tabName: "RECEITAS" })
        .where(
          and(
            eq(manualFields.formId, formId),
            eq(manualFields.tabName, "VENDAS")
          )
        )
        .returning();

      if (updatedFields.length > 0) {
        camposRenomeados += updatedFields.length;
        console.log(`   ✅ ${updatedFields.length} campos renomeados`);
      }

      // PASSO 3: Buscar categorias órfãs (sem pai)
      const orphanCategories = await db
        .select()
        .from(manualFields)
        .where(
          and(
            eq(manualFields.formId, formId),
            eq(manualFields.tabName, "RECEITAS"),
            isNull(manualFields.parentFieldId)
          )
        );

      if (orphanCategories.length === 0) {
        console.log(`   ⚠️  Sem categorias órfãs, pulando...`);
        continue;
      }

      // PASSO 4: Criar campo pai "Receitas de Vendas"
      const receitasVendasId = randomUUID();
      await db.insert(manualFields).values({
        id: receitasVendasId,
        formId: formId,
        tabName: "RECEITAS",
        fieldKey: `receitas_vendas_${period.id}`,
        label: "Receitas de Vendas",
        fieldType: "COMPOSITE",
        parentFieldId: null,
        displayOrder: 0,
        isUserCreated: false,
        isActive: true,
      });
      camposPaisCriados++;

      // PASSO 5: Criar campo pai "Receitas Não Operacionais"
      const receitasNaoOpId = randomUUID();
      const maxOrder = Math.max(...orphanCategories.map(c => c.displayOrder), 0);
      await db.insert(manualFields).values({
        id: receitasNaoOpId,
        formId: formId,
        tabName: "RECEITAS",
        fieldKey: `receitas_nao_op_${period.id}`,
        label: "Receitas Não Operacionais",
        fieldType: "COMPOSITE",
        parentFieldId: null,
        displayOrder: maxOrder + 1000,
        isUserCreated: false,
        isActive: true,
      });
      camposPaisCriados++;

      // PASSO 6: Reparentar categorias para "Receitas de Vendas"
      for (const category of orphanCategories) {
        await db
          .update(manualFields)
          .set({ parentFieldId: receitasVendasId })
          .where(eq(manualFields.id, category.id));
        categoriasReparentadas++;
      }

      console.log(`   ✅ Criados 2 pais, ${orphanCategories.length} categorias reparentadas`);
      periodosProcessados++;
    }

    console.log("\n📊 Resumo Final:");
    console.log(`   - Períodos processados: ${periodosProcessados}/${periods.length}`);
    console.log(`   - Campos renomeados (VENDAS → RECEITAS): ${camposRenomeados}`);
    console.log(`   - Campos pais criados: ${camposPaisCriados}`);
    console.log(`   - Categorias reparentadas: ${categoriasReparentadas}`);
    console.log("\n✅ Reestruturação aplicada com sucesso!\n");

  } catch (error) {
    console.error("❌ Erro:", error);
    throw error;
  }
}

applyReceitasStructureToPeriods()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
