import { db } from "./db";
import { sql } from "drizzle-orm";

/**
 * Script de Migração: Reorganizar Empresa Teste 2
 * 
 * Objetivo: Converter estrutura plana de CONTAS_PAGAR e CONTAS_RECEBER
 * para estrutura hierárquica (Curto Prazo / Longo Prazo)
 * 
 * Tenant: Empresa Teste 2 (051324c4-3537-4772-8743-f5b4ed3e3519)
 */

const TENANT_ID = '051324c4-3537-4772-8743-f5b4ed3e3519';

interface FieldMapping {
  oldFieldKey: string;
  oldLabel: string;
  newLabel: string;
  newParentLabel: string;
}

// Campos CURTO PRAZO que mapeiam 1:1
const CONTAS_PAGAR_CP_MAPPING: FieldMapping[] = [
  {
    oldFieldKey: 'pagar_fornecedores',
    oldLabel: 'Fornecedores',
    newLabel: 'CP Cp Fornecedores',
    newParentLabel: 'Contas a Pagar Curto Prazo (Até 365 dias)'
  },
  {
    oldFieldKey: 'pagar_empr_stimos_banc_rios',
    oldLabel: 'Empréstimos Bancários',
    newLabel: 'CP Cp Emprést. / Financ.',
    newParentLabel: 'Contas a Pagar Curto Prazo (Até 365 dias)'
  }
];

// Campo CURTO PRAZO que soma múltiplos campos antigos
const CONTAS_PAGAR_CP_SUM_MAPPING = {
  newLabel: 'CP Cp Impostos / Folha de Pgt',
  newParentLabel: 'Contas a Pagar Curto Prazo (Até 365 dias)',
  oldFields: [
    { key: 'pagar_impostos_a_pagar', label: 'Impostos a Pagar' },
    { key: 'pagar_sal_rios_a_pagar', label: 'Salários a Pagar' }
  ]
};

// Campos LONGO PRAZO (criar vazios com valor 0)
const CONTAS_PAGAR_LP_FIELDS = [
  'CP Lp Fornecedores',
  'CP Lp Emprést. / Financ.',
  'CP Lp Impostos'
];

// Campo CURTO PRAZO que soma múltiplos campos antigos
const CONTAS_RECEBER_CP_SUM_MAPPING = {
  newLabel: 'CR Cp Clientes',
  newParentLabel: 'Contas a Receber Curto Prazo (Até 365 dias)',
  oldFields: [
    { key: 'receber_duplicatas_a_receber', label: 'Duplicatas a Receber' },
    { key: 'receber_cheques_a_receber', label: 'Cheques a Receber' },
    { key: 'receber_cart_es_a_receber', label: 'Cartões a Receber' }
  ]
};

// Campos LONGO PRAZO (criar vazios com valor 0)
const CONTAS_RECEBER_LP_FIELDS = [
  'CR Lp Clientes',
  'CR Lp Venda de Imobilizado',
  'CR Lp Empréstimos Concedidos'
];

// Campos CURTO PRAZO adicionais (criar vazios com valor 0)
const CONTAS_RECEBER_CP_ADDITIONAL = [
  'CR Cp Venda de Imobilizado',
  'CR Cp Empréstimos Concedidos'
];

async function main() {
  console.log('🚀 Iniciando migração da Empresa Teste 2...\n');

  try {
    // 1. Buscar todos os períodos e forms da empresa
    const periodsAndForms = await db.execute(sql`
      SELECT 
        mep.id as period_id,
        mep.month,
        mep.year,
        mform.id as form_id,
        b.name as branch_name
      FROM manual_entry_periods mep
      JOIN branches b ON b.id = mep.branch_id
      JOIN manual_forms mform ON mform.period_id = mep.id
      WHERE b.tenant_id = ${TENANT_ID}
      ORDER BY mep.year, mep.month
    `);

    console.log(`📊 Encontrados ${periodsAndForms.rows.length} períodos para migrar\n`);

    for (const row of periodsAndForms.rows) {
      const { period_id, month, year, form_id, branch_name } = row as any;
      console.log(`\n📅 Processando ${month}/${year} - ${branch_name} (form: ${form_id})`);

      // Verificar se CONTAS_PAGAR já foi migrado
      const cpMigrated = await db.execute(sql`
        SELECT 1 FROM manual_fields
        WHERE form_id = ${form_id}
          AND label = 'Contas a Pagar Curto Prazo (Até 365 dias)'
          AND is_active = true
      `);

      if (cpMigrated.rows.length === 0) {
        console.log('  💰 Migrando CONTAS_PAGAR...');
        await migrateContasPagar(form_id, month, year);
      } else {
        console.log('  ⏭️  CONTAS_PAGAR já migrado');
      }

      // Verificar se CONTAS_RECEBER já foi migrado
      const crMigrated = await db.execute(sql`
        SELECT 1 FROM manual_fields
        WHERE form_id = ${form_id}
          AND label = 'Contas a Receber Curto Prazo (Até 365 dias)'
          AND is_active = true
      `);

      if (crMigrated.rows.length === 0) {
        console.log('  💸 Migrando CONTAS_RECEBER...');
        await migrateContasReceber(form_id, month, year);
      } else {
        console.log('  ⏭️  CONTAS_RECEBER já migrado');
      }
    }

    console.log('\n\n✅ Migração concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    throw error;
  }
}

async function migrateContasPagar(formId: string, month: number, year: number) {
  console.log('  💰 Migrando CONTAS_PAGAR...');

  // 1. Criar campos pais hierárquicos
  const curtoPrazoId = await ensureParentField(
    formId,
    'CONTAS_PAGAR',
    'Contas a Pagar Curto Prazo (Até 365 dias)',
    'CALCULATED',
    null,
    10
  );

  const longoPrazoId = await ensureParentField(
    formId,
    'CONTAS_PAGAR',
    'Contas a Pagar Longo Prazo (Mais de 365 dias)',
    'CALCULATED',
    null,
    20
  );

  // 2. Migrar campos CURTO PRAZO simples (1:1)
  for (const mapping of CONTAS_PAGAR_CP_MAPPING) {
    await migrateSimpleField(
      formId,
      'CONTAS_PAGAR',
      mapping.oldFieldKey,
      mapping.newLabel,
      curtoPrazoId
    );
  }

  // 3. Migrar campo CURTO PRAZO com soma (Impostos + Salários)
  await migrateSumFields(
    formId,
    'CONTAS_PAGAR',
    CONTAS_PAGAR_CP_SUM_MAPPING.oldFields,
    CONTAS_PAGAR_CP_SUM_MAPPING.newLabel,
    curtoPrazoId
  );

  // 4. Atualizar parent de "CP Cp Atrasadas" (já existe)
  await updateFieldParent(
    formId,
    'CONTAS_PAGAR',
    'CP Cp Atrasadas',
    curtoPrazoId
  );

  // 5. Criar campos LONGO PRAZO vazios (valor = "0")
  let lpPosition = 30;
  for (const fieldLabel of CONTAS_PAGAR_LP_FIELDS) {
    await createEmptyField(
      formId,
      'CONTAS_PAGAR',
      fieldLabel,
      longoPrazoId,
      lpPosition++
    );
  }

  // 6. Desativar campos antigos
  await deactivateOldFields(formId, 'CONTAS_PAGAR', [
    'pagar_fornecedores',
    'pagar_impostos_a_pagar',
    'pagar_sal_rios_a_pagar',
    'pagar_empr_stimos_banc_rios'
  ]);

  console.log('  ✅ CONTAS_PAGAR migrado');
}

async function migrateContasReceber(formId: string, month: number, year: number) {
  console.log('  💸 Migrando CONTAS_RECEBER...');

  // 1. Criar campos pais hierárquicos
  const curtoPrazoId = await ensureParentField(
    formId,
    'CONTAS_RECEBER',
    'Contas a Receber Curto Prazo (Até 365 dias)',
    'CALCULATED',
    null,
    10
  );

  const longoPrazoId = await ensureParentField(
    formId,
    'CONTAS_RECEBER',
    'Contas a Receber Longo Prazo (+de 365 dias)',
    'CALCULATED',
    null,
    20
  );

  // 2. Migrar campo CURTO PRAZO com soma (Duplicatas + Cheques + Cartões → CR Cp Clientes)
  await migrateSumFields(
    formId,
    'CONTAS_RECEBER',
    CONTAS_RECEBER_CP_SUM_MAPPING.oldFields,
    CONTAS_RECEBER_CP_SUM_MAPPING.newLabel,
    curtoPrazoId
  );

  // 3. Somar "Clientes em Atraso" com "CR Cp Inadimplentes"
  await sumIntoExistingField(
    formId,
    'CONTAS_RECEBER',
    'receber_clientes_em_atraso',
    'CR Cp Inadimplentes'
  );

  // 4. Atualizar parent de "CR Cp Inadimplentes"
  await updateFieldParent(
    formId,
    'CONTAS_RECEBER',
    'CR Cp Inadimplentes',
    curtoPrazoId
  );

  // 5. Criar campos CURTO PRAZO adicionais vazios (valor = "0")
  let cpPosition = 15;
  for (const fieldLabel of CONTAS_RECEBER_CP_ADDITIONAL) {
    await createEmptyField(
      formId,
      'CONTAS_RECEBER',
      fieldLabel,
      curtoPrazoId,
      cpPosition++
    );
  }

  // 6. Criar campos LONGO PRAZO vazios (valor = "0")
  let lpPosition = 30;
  for (const fieldLabel of CONTAS_RECEBER_LP_FIELDS) {
    await createEmptyField(
      formId,
      'CONTAS_RECEBER',
      fieldLabel,
      longoPrazoId,
      lpPosition++
    );
  }

  // 7. Desativar campos antigos
  await deactivateOldFields(formId, 'CONTAS_RECEBER', [
    'receber_duplicatas_a_receber',
    'receber_cheques_a_receber',
    'receber_cart_es_a_receber',
    'receber_clientes_em_atraso'
  ]);

  console.log('  ✅ CONTAS_RECEBER migrado');
}

// ===== FUNÇÕES AUXILIARES =====

async function ensureParentField(
  formId: string,
  tabName: string,
  label: string,
  fieldType: string,
  parentFieldId: string | null,
  displayOrder: number
): Promise<string> {
  // Verificar se já existe
  const existing = await db.execute(sql`
    SELECT id FROM manual_fields
    WHERE form_id = ${formId}
      AND tab_name = ${tabName}
      AND label = ${label}
      AND is_active = true
  `);

  if (existing.rows.length > 0) {
    return (existing.rows[0] as any).id;
  }

  // Criar novo
  const result = await db.execute(sql`
    INSERT INTO manual_fields (
      id, form_id, tab_name, field_key, label, field_type,
      parent_field_id, display_order, is_user_created, is_active,
      created_at, updated_at
    )
    VALUES (
      gen_random_uuid(),
      ${formId},
      ${tabName},
      ${`field_${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}`},
      ${label},
      ${fieldType},
      ${parentFieldId},
      ${displayOrder},
      false,
      true,
      NOW(),
      NOW()
    )
    RETURNING id
  `);

  return (result.rows[0] as any).id;
}

async function migrateSimpleField(
  formId: string,
  tabName: string,
  oldFieldKey: string,
  newLabel: string,
  parentFieldId: string
) {
  // Buscar campo antigo e seu valor
  const oldField = await db.execute(sql`
    SELECT mf.id, mfv.value
    FROM manual_fields mf
    LEFT JOIN manual_field_values mfv ON mfv.field_id = mf.id
    WHERE mf.form_id = ${formId}
      AND mf.tab_name = ${tabName}
      AND mf.field_key = ${oldFieldKey}
      AND mf.is_active = true
  `);

  if (oldField.rows.length === 0) return;

  const { value } = oldField.rows[0] as any;

  // Criar novo campo
  const newFieldId = await ensureParentField(
    formId,
    tabName,
    newLabel,
    'MONEY',
    parentFieldId,
    50 // posição intermediária
  );

  // Copiar valor se existir
  if (value) {
    // Verificar se já existe valor para este campo
    const existingValue = await db.execute(sql`
      SELECT id FROM manual_field_values WHERE field_id = ${newFieldId}
    `);

    if (existingValue.rows.length > 0) {
      // Atualizar valor existente
      await db.execute(sql`
        UPDATE manual_field_values
        SET value = ${value}, updated_at = NOW()
        WHERE field_id = ${newFieldId}
      `);
    } else {
      // Inserir novo valor
      await db.execute(sql`
        INSERT INTO manual_field_values (id, field_id, value, created_at, updated_at)
        VALUES (gen_random_uuid(), ${newFieldId}, ${value}, NOW(), NOW())
      `);
    }
  }
}

async function migrateSumFields(
  formId: string,
  tabName: string,
  oldFields: { key: string; label: string }[],
  newLabel: string,
  parentFieldId: string
) {
  // Buscar valores dos campos antigos
  const values: string[] = [];
  
  for (const field of oldFields) {
    const result = await db.execute(sql`
      SELECT mfv.value
      FROM manual_fields mf
      LEFT JOIN manual_field_values mfv ON mfv.field_id = mf.id
      WHERE mf.form_id = ${formId}
        AND mf.tab_name = ${tabName}
        AND mf.field_key = ${field.key}
        AND mf.is_active = true
    `);

    if (result.rows.length > 0) {
      const { value } = result.rows[0] as any;
      if (value && value !== '0') {
        values.push(value);
      }
    }
  }

  // Criar novo campo
  const newFieldId = await ensureParentField(
    formId,
    tabName,
    newLabel,
    'MONEY',
    parentFieldId,
    50
  );

  // Somar valores
  if (values.length > 0) {
    const total = sumStringValues(values);
    
    // Verificar se já existe valor para este campo
    const existingValue = await db.execute(sql`
      SELECT id FROM manual_field_values WHERE field_id = ${newFieldId}
    `);

    if (existingValue.rows.length > 0) {
      // Atualizar valor existente
      await db.execute(sql`
        UPDATE manual_field_values
        SET value = ${total}, updated_at = NOW()
        WHERE field_id = ${newFieldId}
      `);
    } else {
      // Inserir novo valor
      await db.execute(sql`
        INSERT INTO manual_field_values (id, field_id, value, created_at, updated_at)
        VALUES (gen_random_uuid(), ${newFieldId}, ${total}, NOW(), NOW())
      `);
    }
  }
}

async function sumIntoExistingField(
  formId: string,
  tabName: string,
  sourceFieldKey: string,
  targetLabel: string
) {
  // Buscar valor do campo origem
  const sourceResult = await db.execute(sql`
    SELECT mfv.value
    FROM manual_fields mf
    LEFT JOIN manual_field_values mfv ON mfv.field_id = mf.id
    WHERE mf.form_id = ${formId}
      AND mf.tab_name = ${tabName}
      AND mf.field_key = ${sourceFieldKey}
      AND mf.is_active = true
  `);

  if (sourceResult.rows.length === 0) return;
  const sourceValue = (sourceResult.rows[0] as any).value || '0';

  // Buscar valor do campo destino
  const targetResult = await db.execute(sql`
    SELECT mf.id as field_id, mfv.value
    FROM manual_fields mf
    LEFT JOIN manual_field_values mfv ON mfv.field_id = mf.id
    WHERE mf.form_id = ${formId}
      AND mf.tab_name = ${tabName}
      AND mf.label = ${targetLabel}
      AND mf.is_active = true
  `);

  if (targetResult.rows.length === 0) return;
  
  const { field_id, value: targetValue } = targetResult.rows[0] as any;
  const total = sumStringValues([sourceValue, targetValue || '0']);

  // Atualizar valor do campo destino
  const existingValue = await db.execute(sql`
    SELECT id FROM manual_field_values WHERE field_id = ${field_id}
  `);

  if (existingValue.rows.length > 0) {
    // Atualizar valor existente
    await db.execute(sql`
      UPDATE manual_field_values
      SET value = ${total}, updated_at = NOW()
      WHERE field_id = ${field_id}
    `);
  } else {
    // Inserir novo valor
    await db.execute(sql`
      INSERT INTO manual_field_values (id, field_id, value, created_at, updated_at)
      VALUES (gen_random_uuid(), ${field_id}, ${total}, NOW(), NOW())
    `);
  }
}

async function updateFieldParent(
  formId: string,
  tabName: string,
  label: string,
  newParentId: string
) {
  await db.execute(sql`
    UPDATE manual_fields
    SET parent_field_id = ${newParentId}, updated_at = NOW()
    WHERE form_id = ${formId}
      AND tab_name = ${tabName}
      AND label = ${label}
      AND is_active = true
  `);
}

async function createEmptyField(
  formId: string,
  tabName: string,
  label: string,
  parentFieldId: string,
  displayOrder: number
) {
  // Criar campo vazio
  const fieldId = await ensureParentField(
    formId,
    tabName,
    label,
    'MONEY',
    parentFieldId,
    displayOrder
  );

  // Inserir valor "0"
  const existingValue = await db.execute(sql`
    SELECT id FROM manual_field_values WHERE field_id = ${fieldId}
  `);

  if (existingValue.rows.length > 0) {
    // Atualizar valor existente
    await db.execute(sql`
      UPDATE manual_field_values
      SET value = '0', updated_at = NOW()
      WHERE field_id = ${fieldId}
    `);
  } else {
    // Inserir novo valor
    await db.execute(sql`
      INSERT INTO manual_field_values (id, field_id, value, created_at, updated_at)
      VALUES (gen_random_uuid(), ${fieldId}, '0', NOW(), NOW())
    `);
  }
}

async function deactivateOldFields(
  formId: string,
  tabName: string,
  fieldKeys: string[]
) {
  for (const key of fieldKeys) {
    await db.execute(sql`
      UPDATE manual_fields
      SET is_active = false, updated_at = NOW()
      WHERE form_id = ${formId}
        AND tab_name = ${tabName}
        AND field_key = ${key}
    `);
  }
}

function sumStringValues(values: string[]): string {
  const total = values.reduce((acc, val) => {
    // Preservar sinal negativo e remover apenas espaços
    const cleanValue = val.trim();
    if (!cleanValue || cleanValue === '0') return acc;
    
    // Parse como BigInt preservando o sinal
    const num = BigInt(cleanValue);
    return acc + num;
  }, BigInt(0));
  return total.toString();
}

// Executar migração
main()
  .then(() => {
    console.log('\n🎉 Script finalizado!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Erro fatal:', error);
    process.exit(1);
  });
