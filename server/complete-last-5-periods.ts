import { db } from "./db";
import { manualFields, manualFieldValues } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519";
const SET_2024_FORM_ID = "73094818-119f-489e-8d81-e94b84697f53";
const RECEITA_BASE_SETEMBRO = 355500;

const SAZONALIDADE: Record<number, number> = {
  1: -15, 2: -10, 3: 0, 4: 15, 5: 0, 6: 20,
  7: -8, 8: 0, 9: 0, 10: 0, 11: 5, 12: 30,
};

async function completeLast5Periods() {
  console.log("🔄 Completando últimos 5 períodos...\n");

  // 1. Buscar proporções de Set/2024
  const proporcoes = await db.execute(sql`
    SELECT 
      mf.tab_name,
      mf.label,
      mfv.value::numeric / 100.0 as valor_reais
    FROM manual_field_values mfv
    JOIN manual_fields mf ON mf.id = mfv.field_id
    WHERE mf.form_id = ${SET_2024_FORM_ID}
      AND mf.field_type = 'MONEY'
  `);

  const proporcoesPorCampo = new Map<string, number>();
  for (const row of proporcoes.rows) {
    const key = `${row.tab_name}|${row.label}`;
    const valorReais = parseFloat(row.valor_reais as string);
    proporcoesPorCampo.set(key, valorReais / RECEITA_BASE_SETEMBRO);
  }

  // 2. Buscar últimos 5 períodos
  const periodos = await db.execute(sql`
    SELECT mf.id as form_id, mep.month, mep.year
    FROM manual_forms mf
    JOIN manual_entry_periods mep ON mep.id = mf.period_id
    JOIN branches b ON b.id = mep.branch_id
    WHERE b.tenant_id = ${TENANT_ID}
      AND mep.year = 2024
      AND mep.month IN (7, 8, 10, 11, 12)
    ORDER BY mep.year, mep.month
  `);

  console.log(`📅 Populando ${periodos.rows.length} períodos restantes...\n`);

  const crescimentoMensal = Math.pow(2.37, 1 / 59);
  const indiceInicial = { 7: 55, 8: 56, 10: 57, 11: 58, 12: 59 }; // Ajustado

  for (const periodo of periodos.rows) {
    const mes = periodo.month as number;
    const ano = periodo.year as number;
    const formId = periodo.form_id as string;

    console.log(`📅 ${mes.toString().padStart(2, "0")}/${ano}`);

    // Calcular receita bruta
    const indice = indiceInicial[mes as keyof typeof indiceInicial];
    let receitaBruta = 150000 * Math.pow(crescimentoMensal, indice);
    const ajuste = SAZONALIDADE[mes] || 0;
    receitaBruta = receitaBruta * (1 + ajuste / 100);

    console.log(`  💰 Receita Bruta: R$ ${receitaBruta.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`);

    // Buscar campos deste período
    const campos = await db
      .select()
      .from(manualFields)
      .where(
        and(
          eq(manualFields.formId, formId),
          eq(manualFields.fieldType, "MONEY")
        )
      );

    // Deletar valores existentes
    for (const campo of campos) {
      await db.delete(manualFieldValues).where(eq(manualFieldValues.fieldId, campo.id));
    }

    // Popular
    let populados = 0;
    for (const campo of campos) {
      const key = `${campo.tabName}|${campo.label}`;
      const proporcao = proporcoesPorCampo.get(key);

      if (proporcao !== undefined) {
        const valorReais = receitaBruta * proporcao;
        const valorCentavos = Math.round(valorReais * 100).toString();

        await db.insert(manualFieldValues).values({
          fieldId: campo.id,
          value: valorCentavos,
        });
        populados++;
      }
    }

    // Validar
    const result = await db.execute(sql`
      SELECT ROUND(SUM(mfv.value::numeric) / 100, 2) as total_receitas
      FROM manual_field_values mfv
      JOIN manual_fields mf ON mf.id = mfv.field_id
      WHERE mf.form_id = ${formId}
        AND mf.tab_name = 'RECEITAS'
        AND mf.field_type = 'MONEY'
    `);

    const totalReceitas = parseFloat(result.rows[0]?.total_receitas || "0");
    console.log(`  ✅ ${populados} campos, Total RECEITAS: R$ ${totalReceitas.toLocaleString("pt-BR")}\n`);
  }

  console.log("🎉 Últimos 5 períodos completados!");
}

completeLast5Periods()
  .then(() => {
    console.log("\n✅ Script finalizado!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro fatal:", error);
    process.exit(1);
  });
