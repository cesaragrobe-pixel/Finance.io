import { db } from "./db";
import { manualFields, manualFieldValues } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

// Configurações
const TENANT_ID = "051324c4-3537-4772-8743-f5b4ed3e3519"; // HiAto
const FORM_ID = "73094818-119f-489e-8d81-e94b84697f53";
const RECEITA_BASE_INICIAL = 150000; // Janeiro 2020
const CRESCIMENTO_TOTAL = 2.37; // Crescimento fixo para consistência com Set/2024

// Sazonalidade (ajuste % por mês - 1-indexed)
const SAZONALIDADE: Record<number, number> = {
  1: -15,  // Janeiro (baixa pós-festas)
  2: -10,  // Fevereiro (carnaval)
  3: 0,    // Março
  4: 15,   // Abril (Páscoa)
  5: 0,    // Maio
  6: 20,   // Junho (Festas juninas)
  7: -8,   // Julho (férias)
  8: 0,    // Agosto
  9: 0,    // Setembro
  10: 0,   // Outubro
  11: 5,   // Novembro (pré-Natal)
  12: 30,  // Dezembro (Natal, festas)
};

// Meses que devem ter prejuízo (8 de 60 = 13%)
const MESES_PREJUIZO = [1, 2, 7, 13, 14, 19, 31, 43]; // Indices de períodos

// Função para gerar variação mensal realista
function getVariacaoMensal(): number {
  const rand = Math.random() * 100;
  if (rand <= 70) {
    // 70%: variação pequena (±3% a ±8%)
    return (Math.random() * 11 - 3); // -3 a +8
  } else if (rand <= 90) {
    // 20%: variação média (±10% a ±15%)
    return (Math.random() * 25 - 10); // -10 a +15
  } else {
    // 10%: variação grande (±20% a ±30%)
    return (Math.random() * 50 - 20); // -20 a +30
  }
}

// Função para calcular receita bruta de um período
function calcularReceitaBruta(periodoIndex: number, mes: number): number {
  // Crescimento gradual (60 meses)
  const crescimentoMensal = Math.pow(CRESCIMENTO_TOTAL, 1 / 59); // 59 porque 0-59 = 60 meses
  let receita = RECEITA_BASE_INICIAL * Math.pow(crescimentoMensal, periodoIndex);

  // Aplicar sazonalidade
  const ajusteSazonal = SAZONALIDADE[mes] || 0;
  receita = receita * (1 + ajusteSazonal / 100);

  // Aplicar variação mensal
  const variacao = getVariacaoMensal();
  receita = receita * (1 + variacao / 100);

  // Se for mês de prejuízo, reduzir receita em 25-35%
  if (MESES_PREJUIZO.includes(periodoIndex)) {
    const reducao = 25 + Math.random() * 10; // 25% a 35%
    receita = receita * (1 - reducao / 100);
  }

  return Math.round(receita);
}

// Converter valor em REAIS para centavos (string)
function toCentavos(valorReais: number): string {
  return Math.round(valorReais * 100).toString();
}

// Popular uma aba específica
async function popularAba(
  formId: string,
  tabName: string,
  receitaBruta: number,
  periodoIndex: number
): Promise<number> {
  console.log(`  📋 Populando ${tabName}...`);

  // Buscar todos os campos MONEY desta aba
  const camposMoney = await db
    .select()
    .from(manualFields)
    .where(
      and(
        eq(manualFields.formId, formId),
        eq(manualFields.tabName, tabName),
        eq(manualFields.fieldType, "MONEY")
      )
    );

  if (camposMoney.length === 0) {
    console.log(`  ⚠️  Nenhum campo MONEY encontrado em ${tabName}`);
    return 0;
  }

  let totalPopulado = 0;

  // Deletar valores existentes
  for (const campo of camposMoney) {
    await db
      .delete(manualFieldValues)
      .where(eq(manualFieldValues.fieldId, campo.id));
  }

  // Calcular valores conforme parametros-hiato.md
  switch (tabName) {
    case "RECEITAS": {
      // Produtos: 100% da receita bruta (distribuído conforme categorias)
      const produtos = receitaBruta;
      const paes = produtos * 0.24;
      const bolos = produtos * 0.22;
      const confeitaria = produtos * 0.19;
      const bebidas = produtos * 0.18;
      const outros = produtos * 0.17;

      // Distribuir dentro de cada categoria
      const valores: Record<string, number> = {
        "Pão Francês": paes * 0.333,
        "Pão de Forma": paes * 0.333,
        "Salgados Fritos": paes * 0.334,
        "Bolo Simples": bolos * 0.4,
        "Bolo Decorado": bolos * 0.35,
        Tortas: bolos * 0.25,
        "Docinhos Finos": confeitaria * 0.4,
        "Brigadeiros Gourmet": confeitaria * 0.35,
        Macarons: confeitaria * 0.25,
        "Café Expresso": bebidas * 0.45,
        "Sucos Naturais": bebidas * 0.35,
        Refrigerantes: bebidas * 0.2,
        Sanduíches: outros * 0.45,
        Pizzas: outros * 0.3,
        "Quiches e Empadas": outros * 0.25,
      };

      // Deduções
      valores["Devoluções de Vendas"] = -(receitaBruta * 0.02);
      valores["Descontos Concedidos"] = -(receitaBruta * 0.03);

      // Receitas Não Operacionais (8% da receita líquida)
      const receitaLiquida = receitaBruta * 0.8;
      const receitasNaoOp = receitaLiquida * 0.08;
      valores["Juros Cobrados"] = receitasNaoOp * 0.5;
      valores["Multas Cobradas"] = receitasNaoOp * 0.2;
      valores["Outras Receitas Não Operacionais"] = receitasNaoOp * 0.3;

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "CUSTOS_VARIAVEIS": {
      // CMV: 33% da receita bruta
      const cmv = receitaBruta * 0.33;
      const comissoes = receitaBruta * 0.05;
      const impostos = receitaBruta * 0.15;

      const valores: Record<string, number> = {
        "Matéria Prima - Farinha": cmv * 0.3,
        "Matéria Prima - Ovos": cmv * 0.15,
        "Matéria Prima - Açúcar": cmv * 0.15,
        "Matéria Prima - Manteiga": cmv * 0.1,
        "Matéria Prima - Fermento": cmv * 0.05,
        "Matéria Prima - Leite": cmv * 0.1,
        "Matéria Prima - Chocolate": cmv * 0.05,
        "Matéria Prima - Recheios": cmv * 0.1,
        "Comissão Vendedores": comissoes * 0.7,
        "Comissão Entregas": comissoes * 0.3,
        "ICMS": impostos * 0.6,
        "PIS": impostos * 0.25,
        "COFINS": impostos * 0.15,
      };

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "DESPESAS": {
      // Despesas Operacionais: 28% da receita bruta
      const despOp = receitaBruta * 0.28;

      // Distribuir por tipo de despesa
      const salarios = despOp * 0.35;
      const aluguel = despOp * 0.15;
      const energia = despOp * 0.08;
      const agua = despOp * 0.03;
      const manutencao = despOp * 0.07;
      const telefone = despOp * 0.04;
      const escritorio = despOp * 0.03;
      const marketing = despOp * 0.12;
      const combustivel = despOp * 0.05;
      const admin = despOp * 0.08;

      // Distribuir por centro de custo (conforme parametros)
      const valoresSalarios: Record<string, number> = {
        "FIN - Salários": salarios * 0.12,
        "COM - Salários": salarios * 0.18,
        "PROD - Salários": salarios * 0.35,
        "LOG - Salários": salarios * 0.08,
        "EST - Salários": salarios * 0.07,
        "COMP - Salários": salarios * 0.06,
        "GER - Salários": salarios * 0.1,
        "PAT - Salários": salarios * 0.04,
      };

      const valoresAluguel: Record<string, number> = {
        "FIN - Aluguel": aluguel * 0.1,
        "COM - Aluguel": aluguel * 0.15,
        "PROD - Aluguel": aluguel * 0.4,
        "LOG - Aluguel": aluguel * 0.1,
        "EST - Aluguel": aluguel * 0.1,
        "COMP - Aluguel": aluguel * 0.05,
        "GER - Aluguel": aluguel * 0.05,
        "PAT - Aluguel": aluguel * 0.05,
      };

      // ... outros campos seguem o mesmo padrão
      const valores = {
        ...valoresSalarios,
        ...valoresAluguel,
      };

      // Despesas Não Operacionais: 5% da receita bruta
      const despNaoOp = receitaBruta * 0.05;
      valores["Juros Pagos"] = despNaoOp * 0.6;
      valores["Multas Pagas"] = despNaoOp * 0.15;
      valores["Outras Despesas Não Operacionais"] = despNaoOp * 0.25;

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "CAIXA_BANCOS": {
      // 30% da receita mensal
      const total = receitaBruta * 0.3;
      const valores: Record<string, number> = {
        "Banco do Brasil CC": total * 0.5,
        "Itaú CC": total * 0.35,
        "Caixa Loja": total * 0.15,
      };

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "CONTAS_RECEBER_CP": {
      // 35% da receita mensal
      const total = receitaBruta * 0.35;
      // Distribuir entre vários clientes
      const numCampos = camposMoney.length;
      for (let i = 0; i < numCampos; i++) {
        const valor = total / numCampos;
        await db.insert(manualFieldValues).values({
          fieldId: camposMoney[i].id,
          value: toCentavos(valor),
        });
        totalPopulado += valor;
      }
      break;
    }

    case "CONTAS_RECEBER_LP": {
      // 8% da receita mensal
      const total = receitaBruta * 0.08;
      const numCampos = camposMoney.length;
      for (let i = 0; i < numCampos; i++) {
        const valor = total / numCampos;
        await db.insert(manualFieldValues).values({
          fieldId: camposMoney[i].id,
          value: toCentavos(valor),
        });
        totalPopulado += valor;
      }
      break;
    }

    case "CONTAS_PAGAR_CP": {
      // 45% das despesas totais
      const despesas = receitaBruta * 0.28; // Despesas operacionais
      const total = despesas * 0.45;
      const valores: Record<string, number> = {
        "Fornecedor A": total * 0.35,
        "Fornecedor B": total * 0.3,
        "Impostos a Pagar": total * 0.35,
      };

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "CONTAS_PAGAR_LP": {
      // 1.5x a receita mensal
      const total = receitaBruta * 1.5;
      const numCampos = camposMoney.length;
      for (let i = 0; i < numCampos; i++) {
        const valor = total / numCampos;
        await db.insert(manualFieldValues).values({
          fieldId: camposMoney[i].id,
          value: toCentavos(valor),
        });
        totalPopulado += valor;
      }
      break;
    }

    case "ESTOQUES": {
      // 20% da receita mensal
      const total = receitaBruta * 0.2;
      const valores: Record<string, number> = {
        "Matéria-Prima": total * 0.6,
        "Produtos Acabados": total * 0.4,
      };

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }

    case "IMOBILIZADO": {
      // 3x a receita mensal
      const total = receitaBruta * 3;
      const valores: Record<string, number> = {
        "Forno Industrial": total * 0.17,
        "Batedeira Industrial": total * 0.15,
        "Misturador": total * 0.08,
        "Outros Equipamentos": total * 0.1,
        "Balcões e Vitrines": total * 0.08,
        "Mesas e Cadeiras": total * 0.07,
        "Outros Móveis": total * 0.05,
        "Moto Delivery": total * 0.11,
        "Caminhonete": total * 0.09,
        "Reformas Loja": total * 0.06,
        "Adaptações": total * 0.04,
      };

      for (const campo of camposMoney) {
        const valor = valores[campo.label];
        if (valor !== undefined) {
          await db.insert(manualFieldValues).values({
            fieldId: campo.id,
            value: toCentavos(valor),
          });
          totalPopulado += valor;
        }
      }
      break;
    }
  }

  console.log(`  ✅ ${tabName}: R$ ${(totalPopulado / 1).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`);
  return totalPopulado;
}

// Validar um período
async function validarPeriodo(formId: string, receitaEsperada: number): Promise<boolean> {
  const result = await db.execute(sql`
    SELECT 
      ROUND(SUM(mfv.value::numeric) / 100, 2) as total_receitas
    FROM manual_field_values mfv
    JOIN manual_fields mf ON mf.id = mfv.field_id
    WHERE mf.form_id = ${formId}
      AND mf.tab_name = 'RECEITAS'
      AND mf.field_type = 'MONEY'
  `);

  const totalReceitas = parseFloat(result.rows[0]?.total_receitas || "0");
  const diferenca = Math.abs(totalReceitas - receitaEsperada);
  const percentualDiferenca = (diferenca / receitaEsperada) * 100;

  if (percentualDiferenca > 1) {
    console.error(`  ❌ VALIDAÇÃO FALHOU: Esperado R$ ${receitaEsperada.toLocaleString("pt-BR")}, obtido R$ ${totalReceitas.toLocaleString("pt-BR")} (${percentualDiferenca.toFixed(2)}% diferença)`);
    return false;
  }

  console.log(`  ✅ Validação OK: R$ ${totalReceitas.toLocaleString("pt-BR")}`);
  return true;
}

// Função principal
async function popularTodosPeriodos() {
  console.log("🚀 Iniciando população de 59 períodos históricos...\n");

  // Buscar todos os períodos (exceto Setembro/2024 que já está populado)
  const periodos = await db.execute(sql`
    SELECT mf.id, mep.month, mep.year
    FROM manual_forms mf
    JOIN manual_entry_periods mep ON mep.id = mf.period_id
    JOIN branches b ON b.id = mep.branch_id
    WHERE b.tenant_id = ${TENANT_ID}
      AND NOT (mep.month = 9 AND mep.year = 2024)
    ORDER BY mep.year ASC, mep.month ASC
  `);

  console.log(`📊 Total de períodos a popular: ${periodos.rows.length}\n`);

  let sucessos = 0;
  let falhas = 0;

  for (let i = 0; i < periodos.rows.length; i++) {
    const periodo = periodos.rows[i];
    const mes = periodo.month as number;
    const ano = periodo.year as number;
    const formId = periodo.id as string;

    console.log(`\n[${ i + 1}/${periodos.rows.length}] 📅 ${mes.toString().padStart(2, "0")}/${ano}`);

    // Calcular receita bruta para este período
    const receitaBruta = calcularReceitaBruta(i, mes);
    console.log(`  💰 Receita Bruta: R$ ${receitaBruta.toLocaleString("pt-BR")}`);

    try {
      // Popular todas as 8 abas
      await popularAba(formId, "RECEITAS", receitaBruta, i);
      await popularAba(formId, "CUSTOS_VARIAVEIS", receitaBruta, i);
      await popularAba(formId, "DESPESAS", receitaBruta, i);
      await popularAba(formId, "CAIXA_BANCOS", receitaBruta, i);
      await popularAba(formId, "CONTAS_RECEBER_CP", receitaBruta, i);
      await popularAba(formId, "CONTAS_RECEBER_LP", receitaBruta, i);
      await popularAba(formId, "CONTAS_PAGAR_CP", receitaBruta, i);
      await popularAba(formId, "CONTAS_PAGAR_LP", receitaBruta, i);
      await popularAba(formId, "ESTOQUES", receitaBruta, i);
      await popularAba(formId, "IMOBILIZADO", receitaBruta, i);

      // Validar
      const receitaEsperada = receitaBruta + (receitaBruta * 0.8 * 0.08) - (receitaBruta * 0.05); // Bruta + Não Op - Deduções
      const valido = await validarPeriodo(formId, receitaEsperada);

      if (valido) {
        sucessos++;
        console.log(`  ✅ Período ${mes}/${ano} populado com sucesso!`);
      } else {
        falhas++;
        console.error(`  ❌ Período ${mes}/${ano} FALHOU na validação!`);
        // Continuar mesmo com falha para não interromper todo o processo
      }
    } catch (error) {
      falhas++;
      console.error(`  ❌ ERRO ao popular ${mes}/${ano}:`, error);
    }
  }

  console.log(`\n\n🎉 POPULAÇÃO CONCLUÍDA!`);
  console.log(`✅ Sucessos: ${sucessos}`);
  console.log(`❌ Falhas: ${falhas}`);
  console.log(`📊 Total: ${periodos.rows.length}`);
}

// Executar
popularTodosPeriodos()
  .then(() => {
    console.log("\n✅ Script finalizado!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erro fatal:", error);
    process.exit(1);
  });
