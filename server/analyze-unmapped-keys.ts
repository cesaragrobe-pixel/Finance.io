import { db } from './db';
import { templateFields, manualFields } from '../shared/schema';
import { eq } from 'drizzle-orm';

const unmappedKeys = [
  '1_caixa_cofre', '2_caixa_1', '3_caixa_2',
  'brigadeiros_gourmet', 'cafe_expresso', 'macarons', 'pizzas', 
  'quiches_e_empadas', 'refrigerantes', 'sanduiches', 'sucos_naturais',
  'deducao_receita_1', 'imposto_1', 'imposto_2', 'imposto_3', 'imposto_4',
  'juros_cobrados', 'juros_pagos', 'multas_cobradas', 'multas_pagas',
  'outras_despesas_nao_operacionais', 'outras_receitas_nao_operacionais',
  'descontos_concedidos', 'energia', 'salarios', 'baanco_3',
  'conta_corrente_banco_1', 'conta_corrente_banco_2', 'conta_corrente_banco_3',
  'cp_lp_impostos_folha_de_pgt', 'docinhos_finos'
];

async function analyzeUnmappedKeys() {
  console.log('🔍 ANALISANDO KEYS NÃO MAPEADAS\n');
  console.log('==========================================\n');

  const results: Array<{key: string, template: number, manual: number}> = [];

  for (const key of unmappedKeys) {
    const inTemplate = await db.select().from(templateFields).where(eq(templateFields.semanticKey, key));
    const inManual = await db.select().from(manualFields).where(eq(manualFields.semanticKey, key));
    
    results.push({
      key,
      template: inTemplate.length,
      manual: inManual.length
    });
  }

  // Ordenar por total de uso (maior primeiro)
  results.sort((a, b) => (b.template + b.manual) - (a.template + a.manual));

  console.log('KEYS ORDENADAS POR USO:\n');
  results.forEach(r => {
    const total = r.template + r.manual;
    if (total > 0) {
      console.log(`${r.key.padEnd(35)} | T: ${r.template.toString().padStart(3)} | M: ${r.manual.toString().padStart(5)} | Total: ${total}`);
    }
  });

  const totalTemplateUsage = results.reduce((sum, r) => sum + r.template, 0);
  const totalManualUsage = results.reduce((sum, r) => sum + r.manual, 0);

  console.log('\n==========================================');
  console.log('RESUMO');
  console.log('==========================================\n');

  console.log(`📊 Total de registros usando keys não mapeadas:`);
  console.log(`   Template fields: ${totalTemplateUsage}`);
  console.log(`   Manual fields: ${totalManualUsage}`);
  console.log(`   TOTAL: ${totalTemplateUsage + totalManualUsage}\n`);

  if (totalTemplateUsage + totalManualUsage > 0) {
    console.log('⚠️  CRÍTICO: Essas keys ESTÃO em uso!');
    console.log('   AÇÃO: Devem ser mapeadas para evitar quebra de relatórios.');
  } else {
    console.log('ℹ️  Nenhuma dessas keys está em uso atualmente.');
  }
}

analyzeUnmappedKeys()
  .then(() => {
    console.log('\n✅ Análise completa!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Erro:', error);
    process.exit(1);
  });
