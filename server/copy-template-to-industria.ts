import { db } from './db';
import { templates, templateFields } from '../shared/schema';
import { sql } from 'drizzle-orm';

// Template source (Consultoria)
const SOURCE_TEMPLATE_ID = 'ea3ce190-f324-4057-9e19-6a59a3497e18';
const SOURCE_TENANT_ID = 'a98a59d0-9b51-4ce4-97d5-4fb376127447';

// Target (Indústria Alimentícia)
const TARGET_TENANT_ID = '051324c4-3537-4772-8743-f5b4ed3e3519';

interface FieldData {
  id: string;
  label: string;
  fieldType: string;
  tab: string | null;
  parentFieldId: string | null;
  displayOrder: number;
}

async function main() {
  console.log('🚀 Iniciando cópia do template da Consultoria → Indústria...\n');

  try {
    // 1. Buscar dados do template source
    console.log('📋 Buscando template da Consultoria...');
    const sourceTemplate = await db.execute(sql`
      SELECT id, name, sector, description, fields_count
      FROM templates
      WHERE id = ${SOURCE_TEMPLATE_ID}
      LIMIT 1
    `);

    if (sourceTemplate.rows.length === 0) {
      throw new Error('Template da Consultoria não encontrado!');
    }

    const templateData = sourceTemplate.rows[0] as any;
    console.log(`✅ Template encontrado: ${templateData.name} (${templateData.fields_count} campos)\n`);

    // 2. Criar novo template no tenant da Indústria
    console.log('📝 Criando novo template no tenant da Indústria...');
    const newTemplate = await db.execute(sql`
      INSERT INTO templates (name, sector, description, fields_count, tenant_id)
      VALUES (
        'Template Indústria Alimentícia',
        ${templateData.sector},
        'Cópia exata do template da Consultoria para Indústria Alimentícia',
        ${templateData.fields_count},
        ${TARGET_TENANT_ID}
      )
      RETURNING id, name, tenant_id
    `);

    const newTemplateId = (newTemplate.rows[0] as any).id;
    console.log(`✅ Template criado: ID = ${newTemplateId}\n`);

    // 3. Buscar TODOS os campos do template source (ordenados para criar pais primeiro)
    console.log('📂 Buscando campos do template source...');
    const sourceFields = await db.execute(sql`
      SELECT 
        id,
        label,
        field_type as "fieldType",
        tab,
        parent_field_id as "parentFieldId",
        display_order as "displayOrder"
      FROM template_fields
      WHERE template_id = ${SOURCE_TEMPLATE_ID}
      ORDER BY 
        CASE WHEN parent_field_id IS NULL THEN 0 ELSE 1 END,
        display_order,
        created_at
    `);

    const fields = sourceFields.rows as unknown as FieldData[];
    console.log(`✅ ${fields.length} campos encontrados\n`);

    // 4. Copiar campos (criar pais primeiro, depois filhos)
    const idMap = new Map<string, string>(); // Mapeia ID antigo → ID novo

    console.log('🔄 Copiando campos...');
    let parentCount = 0;
    let childCount = 0;

    for (const field of fields) {
      const isParent = !field.parentFieldId;
      
      if (isParent) {
        // Criar campo pai
        const result = await db.execute(sql`
          INSERT INTO template_fields (
            template_id,
            label,
            field_type,
            tab,
            parent_field_id,
            display_order
          )
          VALUES (
            ${newTemplateId},
            ${field.label},
            ${field.fieldType},
            ${field.tab},
            NULL,
            ${field.displayOrder}
          )
          RETURNING id
        `);

        const newFieldId = (result.rows[0] as any).id;
        idMap.set(field.id, newFieldId);
        parentCount++;
        console.log(`  ✓ Pai: ${field.label} (${field.fieldType})`);
      }
    }

    console.log(`\n✅ ${parentCount} campos pais criados\n`);

    // Agora criar os filhos
    for (const field of fields) {
      const isChild = !!field.parentFieldId;
      
      if (isChild && field.parentFieldId) {
        const newParentId = idMap.get(field.parentFieldId);
        
        if (!newParentId) {
          throw new Error(`Parent ID não encontrado no mapa: ${field.parentFieldId} para campo ${field.label}`);
        }

        const result = await db.execute(sql`
          INSERT INTO template_fields (
            template_id,
            label,
            field_type,
            tab,
            parent_field_id,
            display_order
          )
          VALUES (
            ${newTemplateId},
            ${field.label},
            ${field.fieldType},
            ${field.tab},
            ${newParentId},
            ${field.displayOrder}
          )
          RETURNING id
        `);

        childCount++;
        console.log(`  ✓ Filho: ${field.label} → pai: ${newParentId.substring(0, 8)}...`);
      }
    }

    console.log(`\n✅ ${childCount} campos filhos criados`);
    console.log(`\n🎉 Template copiado com sucesso!`);
    console.log(`   Total: ${parentCount + childCount} campos`);
    console.log(`   Novo Template ID: ${newTemplateId}`);

    // 5. Validação final
    const validation = await db.execute(sql`
      SELECT COUNT(*) as count
      FROM template_fields
      WHERE template_id = ${newTemplateId}
    `);

    const finalCount = (validation.rows[0] as any).count;
    console.log(`\n✅ Validação: ${finalCount} campos no novo template`);

    if (parseInt(finalCount) === fields.length) {
      console.log('✅ Contagem bate! Cópia concluída com sucesso! ✨\n');
    } else {
      console.log(`⚠️  Divergência: Esperado ${fields.length}, encontrado ${finalCount}`);
    }

  } catch (error) {
    console.error('❌ Erro durante a cópia:', error);
    throw error;
  }
}

main();
