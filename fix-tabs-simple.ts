import * as fs from 'fs';

// Ler backup com semantic keys genéricas
const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');

// Substituir DIRETAMENTE os nomes das abas antigas por novas
// Esta é uma substituição SIMPLES e SEGURA
let fixedContent = backupContent;

// Substituições diretas (mantendo TUDO o resto igual)
fixedContent = fixedContent.replace(/tab: 'VENDAS'/g, "tab: 'RECEITAS'");
fixedContent = fixedContent.replace(/tab: 'CUSTOS_SERVICOS'/g, "tab: 'CUSTOS_VARIAVEIS'");
fixedContent = fixedContent.replace(/tab: 'DESPESAS_OPERACIONAIS'/g, "tab: 'DESPESAS'");

// Para ATIVO_PASSIVO, precisamos mapear baseado no contexto (olhando o oldKey)
// Vamos fazer isso linha por linha

const lines = fixedContent.split('\n');
const outputLines: string[] = [];
let currentOldKey = '';

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Detectar oldKey
  const oldKeyMatch = line.match(/oldKey:\s*'([^']+)'/);
  if (oldKeyMatch) {
    currentOldKey = oldKeyMatch[1];
  }
  
  // Se linha tem tab: 'ATIVO_PASSIVO', substituir baseado no oldKey
  if (line.includes("tab: 'ATIVO_PASSIVO'")) {
    // Mapeamento baseado em padrões conhecidos
    if (currentOldKey.includes('estoque') || currentOldKey.includes('insumo') || currentOldKey.includes('farinha')) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", "tab: 'ESTOQUES'");
    } else if (currentOldKey.includes('imobilizado') || currentOldKey.includes('veiculo') || currentOldKey.includes('equipamento')) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", "tab: 'IMOBILIZADO'");
    } else if (currentOldKey.includes('caixa') || currentOldKey.includes('banco')) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", "tab: 'CAIXA_BANCOS'");
    } else if (currentOldKey.includes('receber') || currentOldKey.includes('duplicatas_a_receber')) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", "tab: 'CONTAS_RECEBER'");
    } else if (currentOldKey.includes('pagar') || currentOldKey.includes('fornecedores') || currentOldKey.includes('duplicatas_a_pagar')) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", "tab: 'CONTAS_PAGAR'");
    }
  }
  
  outputLines.push(line);
}

const finalContent = outputLines.join('\n');

// Salvar
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

// Verificar resultado
const tabCounts: Record<string, number> = {};
const tabMatches = finalContent.match(/tab:\s*'([^']+)'/g) || [];

for (const match of tabMatches) {
  const tab = match.match(/'([^']+)'/)?.[1];
  if (tab) {
    tabCounts[tab] = (tabCounts[tab] || 0) + 1;
  }
}

console.log('\n📊 Distribuição de campos por aba:');
for (const [tab, count] of Object.entries(tabCounts).sort()) {
  console.log(`   ${tab}: ${count} campos`);
}

// Verificar se ainda existem abas antigas
const oldTabs = ['VENDAS', 'CUSTOS_SERVICOS', 'DESPESAS_OPERACIONAIS', 'ATIVO_PASSIVO'];
const remaining = oldTabs.filter(tab => tabCounts[tab]);

if (remaining.length > 0) {
  console.log('\n⚠️  Ainda existem abas antigas:', remaining);
  console.log('   (Alguns campos não foram mapeados automaticamente)');
} else {
  console.log('\n✅ SUCESSO: Todas as abas foram corrigidas!');
}

console.log('\n✅ Semantic keys genéricas PRESERVADAS (produto_1, produto_2, etc.)');
