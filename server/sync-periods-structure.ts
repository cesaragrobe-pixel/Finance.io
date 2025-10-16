import { db } from "./db";
import { manualFields } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519";
const SET_2024_FORM_ID = "73094818-119f-489e-8d81-e94b84697f53"; // Template canônico

async function syncPeriodsStructure() {
  console.log("🔧 Sincronizando estrutura de todos os períodos com Set/2024...\n");

  // 1. Extrair estrutura canônica de Set/2024
  console.log("📋 Extraindo estrutura canônica de Set/2024...");
  
  const canonicalFields = await db.execute(sql`
    SELECT 
      mf.tab_name,
      mf.field_key,
      mf.label,
      mf.field_type,
      mf.parent_field_id,
      mf.display_order,
      mf.is_user_created,
      parent.label as parent_label
    FROM manual_fields mf
    LEFT JOIN manual_fields parent ON parent.id = mf.parent_field_id
    WHERE mf.form_id = ${SET_2024_FORM_ID}
    ORDER BY mf.tab_name, mf.display_order
  `);

  console.log(`  ✅ ${canonicalFields.rows.length} campos encontrados em Set/2024\n`);

  // 2. Buscar todos os períodos
  const periodos = await db.execute(sql`
    SELECT mf.id as form_id, mep.month, mep.year
    FROM manual_forms mf
    JOIN manual_entry_periods mep ON mep.id = mf.period_id
    JOIN branches b ON b.id = mep.branch_id
    WHERE b.tenant_id = ${TENANT_ID}
      AND NOT (mep.month = 9 AND mep.year = 2024)
    ORDER BY mep.year ASC, mep.month ASC
  `);

  console.log(`🎯 Sincronizando ${periodos.rows.length} períodos...\n`);

  let totalCriadosGlobal = 0;
  let periodosAtualizados = 0;

  // 3. Para cada período
  for (let i = 0; i < periodos.rows.length; i++) {
    const periodo = periodos.rows[i];
    const mes = periodo.month as number;
    const ano = periodo.year as number;
    const formId = periodo.form_id as string;

    console.log(`[${i + 1}/${periodos.rows.length}] 📅 ${mes.toString().padStart(2, "0")}/${ano}`);

    try {
      // Buscar campos existentes deste período
      const camposExistentes = await db
        .select()
        .from(manualFields)
        .where(eq(manualFields.formId, formId));

      // Criar mapa de campos existentes por tab_name + label
      const mapaExistentes = new Map<string, any>();
      for (const campo of camposExistentes) {
        const key = `${campo.tabName}|${campo.label}`;
        mapaExistentes.set(key, campo);
      }

      // Criar mapa de parent_ids (label → id) para este período
      const mapaParents = new Map<string, string>();
      for (const campo of camposExistentes) {
        if (campo.label) {
          mapaParents.set(campo.label, campo.id);
        }
      }

      let camposCriados = 0;

      // Para cada campo canônico
      for (const canonical of canonicalFields.rows) {
        const key = `${canonical.tab_name}|${canonical.label}`;
        
        // Se não existe, criar
        if (!mapaExistentes.has(key)) {
          // Determinar parent_field_id
          let parentFieldId: string | null = null;
          if (canonical.parent_label) {
            parentFieldId = mapaParents.get(canonical.parent_label) || null;
          }

          // Criar campo
          const [novoCampo] = await db
            .insert(manualFields)
            .values({
              formId,
              tabName: canonical.tab_name as string,
              fieldKey: sql`gen_random_uuid()`,
              label: canonical.label as string,
              fieldType: canonical.field_type as "MONEY" | "CALCULATED" | "COMPOSITE" | "PARENT",
              parentFieldId,
              displayOrder: canonical.display_order as number,
              isUserCreated: canonical.is_user_created as boolean,
            })
            .returning();

          // Atualizar mapa de parents para próximas iterações
          if (novoCampo.label) {
            mapaParents.set(novoCampo.label, novoCampo.id);
          }

          camposCriados++;
        }
      }

      if (camposCriados > 0) {
        console.log(`  ✅ ${camposCriados} campos criados`);
        totalCriadosGlobal += camposCriados;
        periodosAtualizados++;
      } else {
        console.log(`  ⏭️  Já estava sincronizado`);
      }

    } catch (error) {
      console.error(`  ❌ ERRO:`, error);
    }
  }

  // 4. Validação final
  console.log(`\n\n🎉 SINCRONIZAÇÃO CONCLUÍDA!`);
  console.log(`✅ Períodos atualizados: ${periodosAtualizados}`);
  console.log(`📝 Total de campos criados: ${totalCriadosGlobal}`);

  // Verificar se todos têm 20 campos MONEY em RECEITAS
  const validacao = await db.execute(sql`
    SELECT 
      mep.month || '/' || mep.year as periodo,
      COUNT(*) as total_campos_money
    FROM manual_fields mf
    JOIN manual_forms fm ON fm.id = mf.form_id
    JOIN manual_entry_periods mep ON mep.id = fm.period_id
    JOIN branches b ON b.id = mep.branch_id
    WHERE b.tenant_id = ${TENANT_ID}
      AND mf.tab_name = 'RECEITAS'
      AND mf.field_type = 'MONEY'
    GROUP BY mep.month, mep.year, mep.id
    HAVING COUNT(*) < 20
  `);

  if (validacao.rows.length > 0) {
    console.log(`\n⚠️  Períodos com menos de 20 campos MONEY em RECEITAS:`);
    for (const row of validacao.rows) {
      console.log(`  - ${row.periodo}: ${row.total_campos_money} campos`);
    }
  } else {
    console.log(`\n✅ Todos os períodos têm 20 campos MONEY em RECEITAS!`);
  }
}

syncPeriodsStructure()
  .then(() => {
    console.log("\n✅ Script finalizado!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro fatal:", error);
    process.exit(1);
  });
