import * as fs from 'fs';
import * as path from 'path';

// Ler o backup com semantic keys genéricas CORRETAS
const backupContent = fs.readFileSync('server/semantic-keys-mapping.ts.backup', 'utf-8');

// Mapear oldKey para a aba correta (baseado nos CSVs)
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

// Ler todos os CSVs para mapear oldKey → aba correta
const oldKeyToTab: Record<string, string> = {};

for (const [csvFile, tabName] of Object.entries(csvToTab)) {
  const csvPath = path.join('estrutura_10_abas', csvFile);
  if (!fs.existsSync(csvPath)) continue;
  
  const content = fs.readFileSync(csvPath, 'utf-8');
  const lines = content.split('\n').slice(1); // Pular header
  
  for (const line of lines) {
    if (!line.trim()) continue;
    const [oldKey] = line.split(';');
    if (oldKey && oldKey.trim()) {
      oldKeyToTab[oldKey.trim()] = tabName;
    }
  }
}

console.log(`✅ Mapeados ${Object.keys(oldKeyToTab).length} campos para suas abas corretas`);

// Aplicar substituições no backup
let fixedContent = backupContent;

// Substituir APENAS os nomes das abas, mantendo todo o resto
fixedContent = fixedContent.replace(/tab: 'VENDAS'/g, "tab: 'RECEITAS'");
fixedContent = fixedContent.replace(/tab: 'CUSTOS_SERVICOS'/g, "tab: 'CUSTOS_VARIAVEIS'");
fixedContent = fixedContent.replace(/tab: 'DESPESAS_OPERACIONAIS'/g, "tab: 'DESPESAS'");

// Para ATIVO_PASSIVO, preciso substituir linha por linha baseado no oldKey
const lines = fixedContent.split('\n');
const outputLines: string[] = [];

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  
  // Se a linha contém tab: 'ATIVO_PASSIVO', precisamos descobrir qual aba correta
  if (line.includes("tab: 'ATIVO_PASSIVO'")) {
    // Procurar o oldKey nas linhas anteriores
    let oldKey = '';
    for (let j = i - 1; j >= Math.max(0, i - 10); j--) {
      const match = lines[j].match(/oldKey:\s*'([^']+)'/);
      if (match) {
        oldKey = match[1];
        break;
      }
    }
    
    if (oldKey && oldKeyToTab[oldKey]) {
      line = line.replace("tab: 'ATIVO_PASSIVO'", `tab: '${oldKeyToTab[oldKey]}'`);
    }
  }
  
  outputLines.push(line);
}

const finalContent = outputLines.join('\n');

// Salvar o arquivo corrigido
fs.writeFileSync('server/semantic-keys-mapping.ts', finalContent);

console.log('✅ Arquivo semantic-keys-mapping.ts corrigido!');
console.log('   - Semantic keys genéricas: PRESERVADAS ✅');
console.log('   - Nomes das abas: CORRIGIDOS ✅');
