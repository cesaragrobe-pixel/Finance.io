import * as fs from 'fs';
import * as path from 'path';

// Criar mapeamento COMPLETO oldKey → tab dos CSVs
const CSV_MAPPING: Record<string, string> = {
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

const oldKeyToTab: Record<string, string> = {};

// Ler todos os CSVs
for (const [csvFile, tabName] of Object.entries(CSV_MAPPING)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  if (!fs.existsSync(csvPath)) continue;
  
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.trim().split('\n').slice(1); // Skip header
  
  for (const line of lines) {
    if (!line.trim()) continue;
    const [oldKey] = line.split(';');
    if (oldKey?.trim()) {
      oldKeyToTab[oldKey.trim()] = tabName;
    }
  }
}

console.log(`✅ Mapeados ${Object.keys(oldKeyToTab).length} oldKeys dos CSVs`);

// Ler arquivo atual
const currentContent = fs.readFileSync('server/semantic-keys-mapping.ts', 'utf-8');

// Processar linha por linha
const lines = currentContent.split('\n');
const outputLines: string[] = [];
let currentOldKey = '';
let stillAtivoPassivo = 0;
const unmappedKeys: string[] = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Detectar oldKey
  const oldKeyMatch = line.match(/oldKey:\s*'([^']+)'/);
  if (oldKeyMatch) {
    currentOldKey = oldKeyMatch[1];
  }
  
  // Se ainda é ATIVO_PASSIVO, substituir
  if (line.includes("tab: 'ATIVO_PASSIVO'")) {
    if (currentOldKey && oldKeyToTab[currentOldKey]) {
      const correctTab = oldKeyToTab[currentOldKey];
      line = line.replace("tab: 'ATIVO_PASSIVO'", `tab: '${correctTab}'`);
    } else {
      stillAtivoPassivo++;
      if (currentOldKey) unmappedKeys.push(currentOldKey);
    }
  }
  
  outputLines.push(line);
}

const finalContent = outputLines.join('\n');
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

// Verificar resultado final
const tabCounts: Record<string, number> = {};
const tabMatches = finalContent.match(/tab:\s*'([^']+)'/g) || [];

for (const match of tabMatches) {
  const tab = match.match(/'([^']+)'/)?.[1];
  if (tab) {
    tabCounts[tab] = (tabCounts[tab] || 0) + 1;
  }
}

console.log('\n📊 DISTRIBUIÇÃO FINAL:');
for (const [tab, count] of Object.entries(tabCounts).sort()) {
  console.log(`   ${tab}: ${count} campos`);
}

if (stillAtivoPassivo > 0) {
  console.log(`\n⚠️  Ainda há ${stillAtivoPassivo} campos como ATIVO_PASSIVO`);
  console.log('   Campos não mapeados (não estão nos CSVs):');
  for (const key of unmappedKeys.slice(0, 10)) {
    console.log(`      - ${key}`);
  }
  if (unmappedKeys.length > 10) {
    console.log(`      ... e mais ${unmappedKeys.length - 10}`);
  }
} else {
  console.log('\n✅ SUCESSO TOTAL: Todas as abas corrigidas!');
  console.log('✅ Semantic keys genéricas PRESERVADAS!');
}
