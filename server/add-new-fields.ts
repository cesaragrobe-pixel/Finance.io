import { db } from "./db";
import { manualFields, manualFieldValues, manualForms, manualEntryPeriods, branches } from "../shared/schema";
import { eq, and } from "drizzle-orm";

async function addNewFields() {
  console.log("🔧 Adicionando novos campos em CONTAS_PAGAR e CONTAS_RECEBER...\n");

  // 1. Buscar branch HiAto - Indústria Alimentícia
  const hiato = await db.query.branches.findFirst({
    where: (branches, { ilike }) => ilike(branches.name, '%HiAto - Indústria%')
  });

  if (!hiato) {
    console.error("❌ Branch HiAto não encontrada");
    return;
  }

  // 2. Buscar todos os períodos
  const periods = await db.query.manualEntryPeriods.findMany({
    where: eq(manualEntryPeriods.branchId, hiato.id),
    orderBy: (periods, { asc }) => [asc(periods.year), asc(periods.month)]
  });

  console.log(`📅 Processando ${periods.length} períodos...\n`);

  for (const period of periods) {
    const periodLabel = `${String(period.month).padStart(2, '0')}/${period.year}`;
    
    // Buscar formulário do período
    const form = await db.query.manualForms.findFirst({
      where: eq(manualForms.periodId, period.id)
    });

    if (!form) continue;

    // ==================== CONTAS_PAGAR ====================
    // Buscar campos atuais de CONTAS_PAGAR
    const contasPagarFields = await db.query.manualFields.findMany({
      where: and(
        eq(manualFields.formId, form.id),
        eq(manualFields.tabName, 'CONTAS_PAGAR')
      ),
      orderBy: (fields, { asc }) => [asc(fields.displayOrder)]
    });

    if (contasPagarFields.length > 0) {
      // Buscar valor total
      const totalPagar = contasPagarFields.find(f => f.label === 'Total a Pagar');
      
      if (totalPagar) {
        const totalValue = await db.query.manualFieldValues.findFirst({
          where: eq(manualFieldValues.fieldId, totalPagar.id)
        });

        if (totalValue) {
          const total = parseFloat(totalValue.value);
          
          // Verificar se já existe o campo "CP Cp Atrasadas"
          const atrasadasExiste = contasPagarFields.find(f => f.label === 'CP Cp Atrasadas');
          
          if (!atrasadasExiste) {
            // Criar campo "CP Cp Atrasadas"
            const [novoCampo] = await db.insert(manualFields).values({
              formId: form.id,
              tabName: 'CONTAS_PAGAR',
              fieldKey: `field_cp_atrasadas_${Date.now()}`,
              label: 'CP Cp Atrasadas',
              fieldType: 'MONEY',
              displayOrder: 1,
              isUserCreated: false,
              isActive: true
            }).returning();

            // Definir valor: maioria zero, eventualmente entre 956000 e 1532600 centavos
            const isAtrasado = Math.random() < 0.15; // 15% de chance de ter atraso
            const valorAtrasadas = isAtrasado 
              ? Math.floor(956000 + Math.random() * (1532600 - 956000))
              : 0;

            await db.insert(manualFieldValues).values({
              fieldId: novoCampo.id,
              value: valorAtrasadas.toString()
            });

            // Ajustar display_order dos outros campos
            for (const campo of contasPagarFields) {
              if (campo.label !== 'Total a Pagar') {
                await db.update(manualFields)
                  .set({ displayOrder: campo.displayOrder + 1 })
                  .where(eq(manualFields.id, campo.id));
              }
            }

            console.log(`   ✅ CONTAS_PAGAR ${periodLabel}: CP Cp Atrasadas = R$ ${(valorAtrasadas / 100).toFixed(2)}`);
          }
        }
      }
    }

    // ==================== CONTAS_RECEBER ====================
    const contasReceberFields = await db.query.manualFields.findMany({
      where: and(
        eq(manualFields.formId, form.id),
        eq(manualFields.tabName, 'CONTAS_RECEBER')
      ),
      orderBy: (fields, { asc }) => [asc(fields.displayOrder)]
    });

    if (contasReceberFields.length > 0) {
      const totalReceber = contasReceberFields.find(f => f.label === 'Total a Receber');
      
      if (totalReceber) {
        const totalValue = await db.query.manualFieldValues.findFirst({
          where: eq(manualFieldValues.fieldId, totalReceber.id)
        });

        if (totalValue) {
          const total = parseFloat(totalValue.value);
          
          const inadimplentesExiste = contasReceberFields.find(f => f.label === 'CR Cp Inadimplentes');
          
          if (!inadimplentesExiste) {
            const [novoInadimplentes] = await db.insert(manualFields).values({
              formId: form.id,
              tabName: 'CONTAS_RECEBER',
              fieldKey: `field_cr_inadimplentes_${Date.now()}`,
              label: 'CR Cp Inadimplentes',
              fieldType: 'MONEY',
              displayOrder: 1,
              isUserCreated: false,
              isActive: true
            }).returning();

            // Valor: 12% do total (inadimplência típica)
            const valorInadimplentes = Math.floor(total * 0.12);

            await db.insert(manualFieldValues).values({
              fieldId: novoInadimplentes.id,
              value: valorInadimplentes.toString()
            });

            // Ajustar display_order
            for (const campo of contasReceberFields) {
              if (campo.label !== 'Total a Receber') {
                await db.update(manualFields)
                  .set({ displayOrder: campo.displayOrder + 1 })
                  .where(eq(manualFields.id, campo.id));
              }
            }

            console.log(`   ✅ CONTAS_RECEBER ${periodLabel}: CR Cp Inadimplentes = R$ ${(valorInadimplentes / 100).toFixed(2)}`);
          }
        }
      }
    }
  }

  console.log("\n✅ Novos campos adicionados com sucesso!");
}

addNewFields().catch(console.error);
