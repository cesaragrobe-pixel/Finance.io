import { db } from './db';
import { sql } from 'drizzle-orm';

const TEMPLATE_ID = '636ed607-0565-4025-97f6-59d67c76c42c';

// Mapeamento: label antigo → novo label
const FIELD_RENAMING: Record<string, string> = {
  // CAIXA_BANCOS
  '1 - Caixa Cofre': 'Caixa Principal',
  '2 - Caixa 1': 'Caixa Loja 1',
  '3 - Caixa 2': 'Caixa Loja 2',
  'Aplicação Banco 1': 'Aplicação Santander',
  'Aplicação Banco 2': 'Aplicação Itaú',
  'Aplicação Banco 3': 'Aplicação Bradesco',
  'Conta Corrente Banco 1': 'CC Santander',
  'Conta Corrente Banco 2': 'CC Itaú',
  'Conta Corrente Banco 3': 'CC Bradesco',

  // VENDAS - Categorias e Produtos
  'Categoria 01': 'Pães e Salgados',
  'Categoria 02': 'Bolos e Tortas',
  'Categoria 03': 'Confeitaria Fina',
  'Categoria 04': 'Bebidas',
  'Categoria 05': 'Outros Produtos',
  'Produto 1.1': 'Pão Francês',
  'Produto 1.2': 'Pão de Forma',
  'Produto 1.3': 'Salgados Fritos',
  'Produto 2.1': 'Bolo Simples',
  'Produto 2.2': 'Bolo Decorado',
  'Produto 2.3': 'Tortas',

  // ESTOQUES - Matérias-Primas e Insumos
  'Categoria A': 'Farinhas e Grãos',
  'Categoria B': 'Laticínios e Ovos',
  'Categoria C': 'Açúcares e Gorduras',
  'Categoria D': 'Outros Insumos',
  'Item A1': 'Farinha de Trigo',
  'Item A2': 'Farinha Integral',
  'Item A3': 'Fermento Biológico',
  'Item B1': 'Leite Integral',
  'Item B2': 'Ovos',
  'Item B3': 'Manteiga',
  'Item C1': 'Açúcar Refinado',
  'Item C2': 'Açúcar Cristal',
  'Item C3': 'Margarina',
  'Item D1': 'Embalagens',
  'Item D2': 'Ingredientes Especiais',
  'Item D3': 'Material de Limpeza',

  // IMOBILIZADO - Equipamentos e Veículos
  'Grupo 1': 'Equipamentos de Produção',
  'Grupo 2': 'Veículos',
  'Grupo 3': 'Móveis e Utensílios',
  'Item 1.1': 'Forno Industrial',
  'Item 1.2': 'Batedeira Industrial',
  'Item 1.3': 'Masseira',
  'Item 2.1': 'Van de Entregas',
  'Item 2.2': 'Moto Delivery',
  'Item 2.3': 'Utilitário',
  'Item 3.1': 'Balcões de Atendimento',
  'Item 3.2': 'Estantes e Prateleiras',
  'Item 3.3': 'Freezers e Refrigeradores',

  // DESPESAS - Despesas Operacionais
  'Despesa 01': 'Aluguel',
  'Despesa 02': 'Energia Elétrica',
  'Despesa 03': 'Água e Esgoto',
  'Despesa 04': 'Telefone e Internet',
  'Despesa 05': 'Salários e Encargos',
  'Despesa 06': 'Marketing e Publicidade',
  'Despesa 07': 'Manutenção e Reparos',
  'Despesa 08': 'Combustível',
  'Despesa 09': 'Material de Escritório',
  'Despesa 10': 'Despesas Administrativas',
};

async function main() {
  console.log('🏷️  Iniciando renomeação de campos genéricos...\n');

  try {
    let renameCount = 0;

    for (const [oldLabel, newLabel] of Object.entries(FIELD_RENAMING)) {
      console.log(`  📝 ${oldLabel} → ${newLabel}`);
      
      const result = await db.execute(sql`
        UPDATE template_fields
        SET label = ${newLabel}
        WHERE template_id = ${TEMPLATE_ID}
          AND label = ${oldLabel}
      `);

      renameCount++;
    }

    console.log(`\n✅ ${renameCount} campos renomeados com sucesso!`);

    // Validar
    console.log('\n🔍 Validando renomeações...');
    const validation = await db.execute(sql`
      SELECT COUNT(*) as count
      FROM template_fields
      WHERE template_id = ${TEMPLATE_ID}
    `);

    const totalFields = (validation.rows[0] as any).count;
    console.log(`   Total de campos no template: ${totalFields}`);
    console.log(`   Campos renomeados: ${renameCount}`);
    console.log(`   Campos mantidos: ${parseInt(totalFields) - renameCount}`);

    console.log('\n✨ Renomeação concluída!\n');

  } catch (error) {
    console.error('❌ Erro durante renomeação:', error);
    throw error;
  }
}

main();
