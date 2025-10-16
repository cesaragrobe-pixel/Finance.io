import { db } from "./db";
import { manualFields, manualFieldValues } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

// Configurações
const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519"; // HiAto
const SET_2024_FORM_ID = "73094818-119f-489e-8d81-e94b84697f53"; // Setembro/2024 (base)
const RECEITA_BASE_SETEMBRO = 355500; // Base de Setembro/2024

// Sazonalidade por mês
const SAZONALIDADE: Record<number, number> = {
  1: -15,  2: -10, 3: 0, 4: 15, 5: 0, 6: 20,
  7: -8, 8: 0, 9: 0, 10: 0, 11: 5, 12: 30,
};

// Meses que devem ter prejuízo (índices 0-59)
const INDICES_PREJUIZO = new Set([0, 1, 6, 12, 13, 18, 30, 42]);

function getVariacaoMensal(): number {
  const rand = Math.random() * 100;
  if (rand <= 70) return (Math.random() * 11 - 3);
  else if (rand <= 90) return (Math.random() * 25 - 10);
  else return (Math.random() * 50 - 20);
}

async function popularTodosPeriodos() {
  console.log("🚀 Iniciando população baseada em Setembro/2024...\n");

  // 1. Buscar proporções de Setembro/2024
  console.log("📊 Analisando estrutura de Setembro/2024...");
  
  const proporcoes = await db.execute(sql`
    SELECT 
      mf.tab_name,
      mf.label,
      mfv.value::numeric / 100.0 as valor_reais,
      mf.id as field_id_set2024
    FROM manual_field_values mfv
    JOIN manual_fields mf ON mf.id = mfv.field_id
    WHERE mf.form_id = ${SET_2024_FORM_ID}
      AND mf.field_type = 'MONEY'
    ORDER BY mf.tab_name, mf.label
  `);

  console.log(`  ✅ ${proporcoes.rows.length} campos MONEY encontrados em Set/2024\n`);

  // Calcular proporções relativas à receita de Setembro
  const proporcoesPorCampo = new Map<string, { tabName: string; label: string; proporcao: number }>();
  
  for (const row of proporcoes.rows) {
    const key = `${row.tab_name}|${row.label}`;
    const valorReais = parseFloat(row.valor_reais as string);
    const proporcao = valorReais / RECEITA_BASE_SETEMBRO;
    proporcoesPorCampo.set(key, {
      tabName: row.tab_name as string,
      label: row.label as string,
      proporcao,
    });
  }

  // 2. Buscar todos os outros períodos
  const periodos = await db.execute(sql`
    SELECT mf.id as form_id, mep.month, mep.year
    FROM manual_forms mf
    JOIN manual_entry_periods mep ON mep.id = mf.period_id
    JOIN branches b ON b.id = mep.branch_id
    WHERE b.tenant_id = ${TENANT_ID}
      AND NOT (mep.month = 9 AND mep.year = 2024)
    ORDER BY mep.year ASC, mep.month ASC
  `);

  console.log(`📅 Total de períodos a popular: ${periodos.rows.length}\n`);

  let sucessos = 0;
  let falhas = 0;
  const crescimentoMensal = Math.pow(2.37, 1 / 59); // Set/2024 é índice 57

  for (let i = 0; i < periodos.rows.length; i++) {
    const periodo = periodos.rows[i];
    const mes = periodo.month as number;
    const ano = periodo.year as number;
    const formId = periodo.form_id as string;

    console.log(`[${i + 1}/${periodos.rows.length}] 📅 ${mes.toString().padStart(2, "0")}/${ano}`);

    try {
      // Calcular receita bruta para este período
      let receitaBruta = 150000 * Math.pow(crescimentoMensal, i);
      
      // Aplicar sazonalidade
      const ajusteSazonal = SAZONALIDADE[mes] || 0;
      receitaBruta = receitaBruta * (1 + ajusteSazonal / 100);
      
      // Aplicar variação mensal
      const variacao = getVariacaoMensal();
      receitaBruta = receitaBruta * (1 + variacao / 100);
      
      // Se for mês de prejuízo, reduzir 25-35%
      if (INDICES_PREJUIZO.has(i)) {
        const reducao = 25 + Math.random() * 10;
        receitaBruta = receitaBruta * (1 - reducao / 100);
      }

      console.log(`  💰 Receita Bruta: R$ ${receitaBruta.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`);

      // Buscar todos os campos MONEY deste período
      const camposPeriodo = await db
        .select()
        .from(manualFields)
        .where(
          and(
            eq(manualFields.formId, formId),
            eq(manualFields.fieldType, "MONEY")
          )
        );

      // Deletar valores existentes
      for (const campo of camposPeriodo) {
        await db
          .delete(manualFieldValues)
          .where(eq(manualFieldValues.fieldId, campo.id));
      }

      // Popular cada campo usando proporções de Set/2024
      let totalPopulado = 0;
      let camposPopulados = 0;

      for (const campo of camposPeriodo) {
        const key = `${campo.tabName}|${campo.label}`;
        const propInfo = proporcoesPorCampo.get(key);

        if (propInfo) {
          const valorReais = receitaBruta * propInfo.proporcao;
          const valorCentavos = Math.round(valorReais * 100).toString();

          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: valorCentavos,
          });

          totalPopulado += valorReais;
          camposPopulados++;
        }
      }

      // Validar total de RECEITAS
      const result = await db.execute(sql`
        SELECT ROUND(SUM(mfv.value::numeric) / 100, 2) as total_receitas
        FROM manual_field_values mfv
        JOIN manual_fields mf ON mf.id = mfv.field_id
        WHERE mf.form_id = ${formId}
          AND mf.tab_name = 'RECEITAS'
          AND mf.field_type = 'MONEY'
      `);

      const totalReceitas = parseFloat(result.rows[0]?.total_receitas || "0");
      
      // Calcular receita esperada (bruta + não op - deduções)
      const receitaLiquida = receitaBruta * 0.8;
      const receitasNaoOp = receitaLiquida * 0.08;
      const deducoes = receitaBruta * 0.05;
      const receitaEsperada = receitaBruta + receitasNaoOp - deducoes;
      
      const diferenca = Math.abs(totalReceitas - receitaEsperada);
      const percentualDif = (diferenca / receitaEsperada) * 100;

      if (percentualDif > 2) {
        console.log(`  ⚠️  RECEITAS: R$ ${totalReceitas.toLocaleString("pt-BR")} (esperado R$ ${receitaEsperada.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} - ${percentualDif.toFixed(1)}% dif)`);
        falhas++;
      } else {
        console.log(`  ✅ Populado: ${camposPopulados} campos, Total RECEITAS: R$ ${totalReceitas.toLocaleString("pt-BR")}`);
        sucessos++;
      }

    } catch (error) {
      console.error(`  ❌ ERRO:`, error);
      falhas++;
    }
  }

  console.log(`\n\n🎉 POPULAÇÃO CONCLUÍDA!`);
  console.log(`✅ Sucessos: ${sucessos}`);
  console.log(`❌ Falhas: ${falhas}`);
  console.log(`📊 Total: ${periodos.rows.length}`);
}

popularTodosPeriodos()
  .then(() => {
    console.log("\n✅ Script finalizado!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro fatal:", error);
    process.exit(1);
  });
