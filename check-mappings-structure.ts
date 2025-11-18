import { db } from './server/db';
import { dreFieldMapping, balanceSheetFieldMapping } from './shared/schema';

async function checkMappings() {
  console.log('=== Estrutura dos Mapeamentos ===\n');
  
  const dreMappings = await db.select().from(dreFieldMapping).limit(3);
  console.log('📊 Exemplo DRE Mapping:');
  console.log(JSON.stringify(dreMappings[0], null, 2));
  
  const balanceMappings = await db.select().from(balanceSheetFieldMapping).limit(3);
  console.log('\n📈 Exemplo Balance Sheet Mapping:');
  console.log(JSON.stringify(balanceMappings[0], null, 2));
  
  process.exit(0);
}

checkMappings();
