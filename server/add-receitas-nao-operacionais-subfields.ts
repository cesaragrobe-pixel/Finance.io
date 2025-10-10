import { db } from "./db";
import { manualFields, manualForms } from "@shared/schema";
import { eq, and } from "drizzle-orm";

async function addReceitasNaoOperacionaisSubfields() {
  console.log("🚀 Starting addition of subcampos to 'Receitas Não Operacionais'...\n");

  try {
    // Step 1: Get all forms for HiAto tenant (all periods)
    const allForms = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.tenantId, "051324c4-3537-4772-8743-f5b4ed3e3519"));

    console.log(`📊 Found ${allForms.length} forms (periods) for HiAto\n`);

    let totalCreated = 0;

    // Step 2: For each form/period
    for (const form of allForms) {
      // Get all fields for this form
      const formFields = await db
        .select()
        .from(manualFields)
        .where(eq(manualFields.formId, form.id));

      // Find "Receitas Não Operacionais" parent field
      const receitasNaoOpParent = formFields.find(
        f => f.tabName === "RECEITAS" && 
             f.label === "Receitas Não Operacionais" && 
             !f.parentFieldId
      );

      if (!receitasNaoOpParent) {
        console.log(`⚠️  Form ${form.id} (${form.periodMonth}/${form.periodYear}): Parent field not found, skipping...`);
        continue;
      }

      // Check if subcampos already exist
      const existingSubfields = formFields.filter(f => f.parentFieldId === receitasNaoOpParent.id);
      
      if (existingSubfields.length > 0) {
        console.log(`ℹ️  Form ${form.id} (${form.periodMonth}/${form.periodYear}): Already has ${existingSubfields.length} subcampos, skipping...`);
        continue;
      }

      // Create subcampos
      const subcamposToCreate = [
        { label: "Juros Cobrados", displayOrder: 1 },
        { label: "Multas Cobradas", displayOrder: 2 }
      ];

      for (const subcampo of subcamposToCreate) {
        await db.insert(manualFields).values({
          formId: form.id,
          tabName: "RECEITAS",
          label: subcampo.label,
          fieldType: "MONEY",
          parentFieldId: receitasNaoOpParent.id,
          displayOrder: subcampo.displayOrder
        });
        totalCreated++;
      }

      console.log(`✅ Form ${form.id} (${form.periodMonth}/${form.periodYear}): Created 2 subcampos`);
    }

    console.log(`\n🎉 Process completed!`);
    console.log(`📈 Total subcampos created: ${totalCreated}`);
    console.log(`📊 Forms processed: ${allForms.length}`);

    // Step 3: Verification query
    console.log(`\n🔍 Verification - Sample from Janeiro/2024:`);
    const janForm = allForms.find(f => f.periodMonth === 1 && f.periodYear === 2024);
    if (janForm) {
      const receitasFields = await db
        .select()
        .from(manualFields)
        .where(
          and(
            eq(manualFields.formId, janForm.id),
            eq(manualFields.tabName, "RECEITAS")
          )
        );

      const receitasNaoOp = receitasFields.find(f => f.label === "Receitas Não Operacionais");
      const subfields = receitasFields.filter(f => f.parentFieldId === receitasNaoOp?.id);

      console.log(`   - Receitas Não Operacionais ID: ${receitasNaoOp?.id}`);
      console.log(`   - Subcampos (${subfields.length}):`);
      subfields.forEach(sf => console.log(`     * ${sf.label} (${sf.fieldType})`));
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
