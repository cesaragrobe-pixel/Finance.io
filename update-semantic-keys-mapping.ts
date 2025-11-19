import * as fs from 'fs';

// Ler o JSON consolidado
const csvData = JSON.parse(fs.readFileSync('csv-structure-consolidated.json', 'utf-8'));

// Criar novo arquivo semantic-keys-mapping.ts
let content = `/**
 * SEMANTIC KEYS MAPPING - ESTRUTURA DAS 10 ABAS
 * 
 * Fonte: CSVs originais da pasta estrutura_10_abas/
 * Total: ${csvData.length} campos (${csvData.filter((f: any) => f.fieldType === 'MONEY').length} MONEY + ${csvData.filter((f: any) => f.fieldType === 'CALCULATED').length} CALCULATED + ${csvData.filter((f: any) => f.fieldType === 'COMPOSITE').length} COMPOSITE)
 * 
 * Abas:
 * 1. RECEITAS (14 campos)
 * 2. CUSTOS_VARIAVEIS (7 campos)
 * 3. DESPESAS (10 campos)
 * 4. ESTOQUES (16 campos)
 * 5. IMOBILIZADO (12 campos)
 * 6. CAIXA_BANCOS (9 campos)
 * 7. CONTAS_RECEBER (9 campos)
 * 8. CONTAS_PAGAR (9 campos)
 * 9. RECEBIMENTOS (10 campos)
 * 10. PAGAMENTOS (16 campos)
 */

export interface SemanticKeyMapping {
  semanticKey: string;
  label: string;
  fieldType: 'MONEY' | 'CALCULATED' | 'COMPOSITE';
  tab: string;
  parentSemanticKey?: string;
  displayOrder: number;
}

export const SEMANTIC_KEYS_MIGRATION: SemanticKeyMapping[] = [\n`;

// Agrupar por aba
const tabNames = ['RECEITAS', 'CUSTOS_VARIAVEIS', 'DESPESAS', 'ESTOQUES', 'IMOBILIZADO', 'CAIXA_BANCOS', 'CONTAS_RECEBER', 'CONTAS_PAGAR', 'RECEBIMENTOS', 'PAGAMENTOS'];

tabNames.forEach(tabName => {
  const tabFields = csvData.filter((f: any) => f.tab === tabName);
  const tabNumber = tabNames.indexOf(tabName) + 1;
  const tabCount = tabFields.length;
  
  content += `  // ==========================================\n`;
  content += `  // ABA ${tabNumber}: ${tabName} (${tabCount} campos)\n`;
  content += `  // ==========================================\n`;
  
  tabFields.forEach((field: any, index: number) => {
    content += `  {\n`;
    content += `    semanticKey: '${field.semanticKey}',\n`;
    content += `    label: '${field.label}',\n`;
    content += `    fieldType: '${field.fieldType}',\n`;
    content += `    tab: '${field.tab}',\n`;
    if (field.parentSemanticKey) {
      content += `    parentSemanticKey: '${field.parentSemanticKey}',\n`;
    }
    content += `    displayOrder: ${field.displayOrder}\n`;
    content += `  }${index < tabFields.length - 1 || tabName !== 'PAGAMENTOS' ? ',' : ''}\n`;
  });
  
  content += `\n`;
});

content += `];\n\n`;

// Adicionar estatísticas
content += `export const SEMANTIC_KEYS_STATS = {\n`;
content += `  total: SEMANTIC_KEYS_MIGRATION.length,\n`;
content += `  moneyFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'MONEY').length,\n`;
content += `  calculatedFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'CALCULATED').length,\n`;
content += `  compositeFields: SEMANTIC_KEYS_MIGRATION.filter(m => m.fieldType === 'COMPOSITE').length,\n`;
content += `  tabs: ${tabNames.length}\n`;
content += `};\n`;

fs.writeFileSync('server/semantic-keys-mapping.ts', content);
console.log('✅ Arquivo atualizado: server/semantic-keys-mapping.ts');
console.log(`📊 Total de campos: ${csvData.length}`);
