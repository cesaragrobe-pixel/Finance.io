import * as fs from 'fs';

const content = fs.readFileSync('server/semantic-keys-mapping.ts', 'utf-8');

// Substituir baseado no padrão do newKey
let fixed = content;

// Padrões claros para mapear aba baseado no newKey
const patterns: [RegExp, string][] = [
  [/newKey: 'estoque_\d+'/g, 'ESTOQUES'],
  [/newKey: 'categoria_estoque_\d+'/g, 'ESTOQUES'],
  [/newKey: 'total_estoque'/g, 'ESTOQUES'],
  [/newKey: 'imobilizado_\d+'/g, 'IMOBILIZADO'],
  [/newKey: 'categoria_imobilizado_\d+'/g, 'IMOBILIZADO'],
  [/newKey: 'total_imobilizado'/g, 'IMOBILIZADO'],
  [/newKey: 'caixa_\d+'/g, 'CAIXA_BANCOS'],
  [/newKey: 'banco_\d+'/g, 'CAIXA_BANCOS'],
  [/newKey: 'total_caixa_bancos'/g, 'CAIXA_BANCOS'],
  [/newKey: 'receber_\d+'/g, 'CONTAS_RECEBER'],
  [/newKey: 'total_contas_receber'/g, 'CONTAS_RECEBER'],
  [/newKey: 'pagar_\d+'/g, 'CONTAS_PAGAR'],
  [/newKey: 'total_contas_pagar'/g, 'CONTAS_PAGAR'],
];

// Para cada objeto com ATIVO_PASSIVO, verificar newKey e substituir tab
const lines = fixed.split('\n');
const outputLines: string[] = [];
let inObject = false;
let currentNewKey = '';
let currentTab = '';

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Detectar início de objeto
  if (line.trim() === '{') {
    inObject = true;
    currentNewKey = '';
    currentTab = '';
  }
  
  // Detectar newKey
  const newKeyMatch = line.match(/newKey: '([^']+)'/);
  if (newKeyMatch && inObject) {
    currentNewKey = newKeyMatch[1];
  }
  
  // Detectar tab
  const tabMatch = line.match(/tab: '([^']+)'/);
  if (tabMatch && inObject) {
    currentTab = tabMatch[1];
  }
  
  // Se é ATIVO_PASSIVO e temos newKey, substituir
  if (line.includes("tab: 'ATIVO_PASSIVO'") && currentNewKey) {
    // Determinar aba baseado no newKey
    let correctTab = 'ATIVO_PASSIVO';
    
    for (const [pattern, tab] of patterns) {
      if (pattern.test(`newKey: '${currentNewKey}'`)) {
        correctTab = tab;
        break;
      }
    }
    
    if (correctTab !== 'ATIVO_PASSIVO') {
      line = line.replace("tab: 'ATIVO_PASSIVO'", `tab: '${correctTab}'`);
    }
  }
  
  // Detectar fim de objeto
  if (line.trim() === '},') {
    inObject = false;
  }
  
  outputLines.push(line);
}

fs.writeFileSync('server/semantic-keys-mapping.ts', outputLines.join('\n'));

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

console.log('\n📊 DISTRIBUIÇÃO FINAL:');
for (const [tab, count] of Object.entries(tabCounts).sort()) {
  console.log(`   ${tab}: ${count} campos`);
}

if (tabCounts['ATIVO_PASSIVO']) {
  console.log(`\n⚠️  Ainda há ${tabCounts['ATIVO_PASSIVO']} campos como ATIVO_PASSIVO`);
} else {
  console.log('\n✅ SUCESSO: Todas as abas corrigidas!');
  console.log('✅ Semantic keys genéricas PRESERVADAS!');
  console.log('✅ Total de campos:', Object.values(tabCounts).reduce((a, b) => a + b, 0));
}
