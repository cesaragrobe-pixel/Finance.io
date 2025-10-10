import { db } from "./db";
import { manualFields, manualForms, manualEntryPeriods } from "@shared/schema";
import { eq, and, isNull } from "drizzle-orm";

const BRANCH_ID = "b70f1afe-a999-4a43-8d06-e3626ec3f598"; // HiAto branch

async function addReceitasNaoOperacionaisSubfields() {
  console.log("🚀 Starting addition of subcampos to 'Receitas Não Operacionais'...\n");

  try {
    // Step 1: Get all periods for HiAto branch
    const periods = await db
      .select()
      .from(manualEntryPeriods)
      .where(eq(manualEntryPeriods.branchId, BRANCH_ID));

    console.log(`📊 Found ${periods.length} periods for HiAto\n`);

    let totalCreated = 0;

    // Step 2: For each period
    for (const period of periods) {
      const periodLabel = `${period.month?.toString().padStart(2, '0')}/${period.year}`;
      
      // Get form for this period
      const forms = await db
        .select()
        .from(manualForms)
        .where(eq(manualForms.periodId, period.id))
        .limit(1);

      if (forms.length === 0) {
        console.log(`⚠️  ${periodLabel}: No form found, skipping...`);
        continue;
      }

      const form = forms[0];

      // Get all RECEITAS fields for this form
      const receitasFields = await db
        .select()
        .from(manualFields)
        .where(
          and(
            eq(manualFields.formId, form.id),
            eq(manualFields.tabName, "RECEITAS")
          )
        );

      // Find "Receitas Não Operacionais" parent field
      const receitasNaoOpParent = receitasFields.find(
        f => f.label === "Receitas Não Operacionais" && !f.parentFieldId
      );

      if (!receitasNaoOpParent) {
        console.log(`⚠️  ${periodLabel}: Parent field 'Receitas Não Operacionais' not found, skipping...`);
        continue;
      }

      // Check if subcampos already exist
      const existingSubfields = receitasFields.filter(
        f => f.parentFieldId === receitasNaoOpParent.id
      );

      if (existingSubfields.length > 0) {
        console.log(`ℹ️  ${periodLabel}: Already has ${existingSubfields.length} subcampos, skipping...`);
        continue;
      }

      // Create subcampos
      const subcamposToCreate = [
        { label: "Juros Cobrados", fieldKey: "juros_cobrados", displayOrder: 1 },
        { label: "Multas Cobradas", fieldKey: "multas_cobradas", displayOrder: 2 }
      ];

      for (const subcampo of subcamposToCreate) {
        await db.insert(manualFields).values({
          formId: form.id,
          tabName: "RECEITAS",
          fieldKey: subcampo.fieldKey,
          label: subcampo.label,
          fieldType: "MONEY",
          parentFieldId: receitasNaoOpParent.id,
          displayOrder: subcampo.displayOrder,
          isUserCreated: true,
          isActive: true
        });
        totalCreated++;
      }

      console.log(`✅ ${periodLabel}: Created 2 subcampos`);
    }

    console.log(`\n🎉 Process completed!`);
    console.log(`📈 Total subcampos created: ${totalCreated}`);
    console.log(`📊 Periods processed: ${periods.length}`);

    // Step 3: Verification - Sample from Janeiro/2024
    console.log(`\n🔍 Verification - Sample from Janeiro/2024:`);
    const janPeriod = periods.find(p => p.month === 1 && p.year === 2024);
    if (janPeriod) {
      const janForms = await db
        .select()
        .from(manualForms)
        .where(eq(manualForms.periodId, janPeriod.id))
        .limit(1);

      if (janForms.length > 0) {
        const receitasFields = await db
          .select()
          .from(manualFields)
          .where(
            and(
              eq(manualFields.formId, janForms[0].id),
              eq(manualFields.tabName, "RECEITAS")
            )
          );

        const receitasNaoOp = receitasFields.find(f => f.label === "Receitas Não Operacionais");
        const subfields = receitasFields.filter(f => f.parentFieldId === receitasNaoOp?.id);

        console.log(`   - Receitas Não Operacionais ID: ${receitasNaoOp?.id}`);
        console.log(`   - Subcampos (${subfields.length}):`);
        subfields.forEach(sf => console.log(`     * ${sf.label} (${sf.fieldType})`));
      }
    }

  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  }
}

addReceitasNaoOperacionaisSubfields()
  .then(() => {
    console.log("\n✨ Script finished successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Script failed:", error);
    process.exit(1);
  });
