# 📦 PACOTE COMPLETO: ESTRUTURA DAS 10 ABAS - FINANCEIA

## Arquivos Incluídos

### 📋 Estruturas das Abas (CSVs)
Cada arquivo CSV contém a estrutura completa de uma aba:

1. **01_VENDAS.csv** - Receitas de produtos/serviços (14 campos)
2. **02_CUSTOS_SERVICOS.csv** - Custos variáveis (7 campos)
3. **03_DESPESAS_OPERACIONAIS.csv** - Despesas fixas (10 campos)
4. **04_ATIVO_PASSIVO_ESTOQUES.csv** - Estoques de matéria-prima (16 campos)
5. **05_ATIVO_PASSIVO_IMOBILIZADO.csv** - Equipamentos e ativos fixos (12 campos)
6. **06_ATIVO_PASSIVO_CAIXA_BANCOS.csv** - Saldos bancários (9 campos)
7. **07_ATIVO_PASSIVO_CONTAS_RECEBER.csv** - Valores a receber (9 campos)
8. **08_ATIVO_PASSIVO_CONTAS_PAGAR.csv** - Valores a pagar (9 campos)
9. **09_RECEBIMENTOS.csv** - ⭐ NOVO - Entradas de caixa (10 campos)
10. **10_PAGAMENTOS.csv** - ⭐ NOVO - Saídas de caixa (16 campos)

### 📚 Documentação

- **INSTRUCOES_IMPORTACAO.md** - Guia completo de como usar os CSVs
- **EXEMPLO_DADOS_HISTORICOS.csv** - Exemplo prático com 36 meses de dados
- **LISTA_COMPLETA_SEMANTIC_KEYS.txt** - Lista de todas as 112 semantic keys
- **00_RESUMO_ESTRUTURA.txt** - Visão geral do sistema

## Como Usar

### 1. Extrair o Pacote
```bash
tar -xzf ESTRUTURA_COMPLETA_FINANCEIA_10_ABAS.tar.gz
```

### 2. Revisar as Estruturas
Abrir cada arquivo CSV (01 a 10) para ver:
- semantic_key (identificador único)
- label (nome do campo)
- field_type (MONEY, CALCULATED, COMPOSITE)
- parent_semantic_key (hierarquia)
- display_order (ordem de exibição)

### 3. Criar Dados Históricos
Usar o template do `EXEMPLO_DADOS_HISTORICOS.csv`:
- Adicionar colunas: jan_2022, fev_2022, ..., dez_2024
- Preencher SOMENTE campos MONEY
- Valores em CENTAVOS (ex: R$ 1.500,00 = 150000)

### 4. Adicionar Coluna de Vinculação (Opcional)
Criar coluna `relatorio_vinculo` para documentar onde cada campo aparece:
```csv
semantic_key,label,relatorio_vinculo,jan_2022,...
pao_frances,Pão Francês,DRE - Receita Bruta,500000,...
```

### 5. Importar no Sistema
Após preencher os dados, importar via:
- SQL Script (mais rápido)
- API de importação
- Interface web

## Informações Importantes

### Campos MONEY vs CALCULATED
- **MONEY**: Recebem valores do usuário (armazenados no banco)
- **CALCULATED**: Calculados automaticamente (soma dos filhos)
- **COMPOSITE**: Agrupadores de outros campos

### Valores em Centavos
SEMPRE inserir valores em centavos:
- R$ 1.500,00 → 150000
- R$ 25.000,00 → 2500000
- R$ 350,50 → 35050

### Hierarquia
- Campos com `parent_semantic_key` são filhos
- Valores dos filhos somam automaticamente para o pai
- Campos CALCULATED/COMPOSITE NÃO precisam de dados

## Total de Campos: 112
- 70 campos MONEY (armazenam dados)
- 36 campos CALCULATED (calculados)
- 6 campos COMPOSITE (agrupadores)

## Suporte
Para dúvidas sobre a estrutura ou importação, consulte:
- INSTRUCOES_IMPORTACAO.md (guia detalhado)
- EXEMPLO_DADOS_HISTORICOS.csv (template prático)
- LISTA_COMPLETA_SEMANTIC_KEYS.txt (referência completa)
