import * as fs from 'fs';
import * as path from 'path';

// Mapeamento CORRETO de CSV → nome de aba
const csvToTab: Record<string, string> = {
  '01_VENDAS.csv': 'RECEITAS',
  '02_CUSTOS_SERVICOS.csv': 'CUSTOS_VARIAVEIS',
  '03_DESPESAS_OPERACIONAIS.csv': 'DESPESAS',
  '04_ATIVO_PASSIVO_ESTOQUES.csv': 'ESTOQUES',
  '05_ATIVO_PASSIVO_IMOBILIZADO.csv': 'IMOBILIZADO',
  '06_ATIVO_PASSIVO_CAIXA_BANCOS.csv': 'CAIXA_BANCOS',
  '07_ATIVO_PASSIVO_CONTAS_RECEBER.csv': 'CONTAS_RECEBER',
  '08_ATIVO_PASSIVO_CONTAS_PAGAR.csv': 'CONTAS_PAGAR',
  '09_RECEBIMENTOS.csv': 'RECEBIMENTOS',
  '10_PAGAMENTOS.csv': 'PAGAMENTOS'
};

// Ler todos os CSVs e criar mapeamento oldKey → tab
const oldKeyToTab: Record<string, string> = {};

for (const [csvFile, tabName] of Object.entries(csvToTab)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  if (!fs.existsSync(csvPath)) {
    console.warn(`⚠️  CSV não encontrado: ${csvPath}`);
    continue;
  }
  
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split('\n');
  
  // Pular header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(';');
    const oldKey = parts[0]?.trim();
    
    if (oldKey) {
      oldKeyToTab[oldKey] = tabName;
    }
  }
}

console.log(`✅ Mapeados ${Object.keys(oldKeyToTab).length} oldKeys para abas corretas`);

// Ler o backup com semantic keys GENÉRICAS
const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');

// Processar linha por linha
const lines = backupContent.split('\n');
let currentOldKey: string | null = null;
const outputLines: string[] = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Detectar oldKey
  const oldKeyMatch = line.match(/oldKey:\s*'([^']+)'/);
  if (oldKeyMatch) {
    currentOldKey = oldKeyMatch[1];
  }
  
  // Se encontrar tab: e temos um oldKey atual, substituir
  if (line.match(/tab:\s*'[^']+'/)) {
    if (currentOldKey && oldKeyToTab[currentOldKey]) {
      const correctTab = oldKeyToTab[currentOldKey];
      line = line.replace(/tab:\s*'[^']+'/, `tab: '${correctTab}'`);
    }
  }
  
  // Se é novo objeto, resetar currentOldKey
  if (line.trim() === '{') {
    currentOldKey = null;
  }
  
  outputLines.push(line);
}

const finalContent = outputLines.join('\n');

// Salvar arquivo corrigido
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

// Verificar resultado
const verifyContent = fs.readFileSync('server/semantic-keys-mapping.ts', 'utf-8');
const tabCounts: Record<string, number> = {};

const tabMatches = verifyContent.match(/tab:\s*'([^']+)'/g) || [];
for (const match of tabMatches) {
  const tab = match.match(/'([^']+)'/)?.[1];
  if (tab) {
    tabCounts[tab] = (tabCounts[tab] || 0) + 1;
  }
}

console.log('\n✅ Arquivo corrigido! Distribuição de campos por aba:');
for (const [tab, count] of Object.entries(tabCounts).sort()) {
  console.log(`   ${tab}: ${count} campos`);
}

// Validar que nenhuma aba antiga permaneceu
const oldTabs = ['VENDAS', 'CUSTOS_SERVICOS', 'DESPESAS_OPERACIONAIS', 'ATIVO_PASSIVO'];
const remainingOldTabs = oldTabs.filter(tab => tabCounts[tab]);

if (remainingOldTabs.length > 0) {
  console.error('\n❌ ERRO: Ainda existem abas antigas:', remainingOldTabs);
  process.exit(1);
} else {
  console.log('\n✅ SUCESSO: Todas as abas foram corrigidas!');
  console.log('✅ Semantic keys genéricas PRESERVADAS (produto_1, produto_2, etc.)');
}
