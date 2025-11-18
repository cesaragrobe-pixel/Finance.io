# 📊 INSTRUÇÕES PARA CRIAÇÃO DE DADOS HISTÓRICOS

## Estrutura dos Arquivos Recebidos

Você recebeu 10 arquivos CSV com a estrutura de cada aba:
1. `01_VENDAS.csv`
2. `02_CUSTOS_SERVICOS.csv`
3. `03_DESPESAS_OPERACIONAIS.csv`
4. `04_ATIVO_PASSIVO_ESTOQUES.csv`
5. `05_ATIVO_PASSIVO_IMOBILIZADO.csv`
6. `06_ATIVO_PASSIVO_CAIXA_BANCOS.csv`
7. `07_ATIVO_PASSIVO_CONTAS_RECEBER.csv`
8. `08_ATIVO_PASSIVO_CONTAS_PAGAR.csv`
9. `09_RECEBIMENTOS.csv`
10. `10_PAGAMENTOS.csv`

## Como Criar os Dados Históricos

### Passo 1: Identificar Campos MONEY

Nos CSVs, você encontrará 3 tipos de campos:
- **MONEY**: São os campos que DEVEM receber valores
- **CALCULATED**: São calculados automaticamente (NÃO precisa preencher)
- **COMPOSITE**: São agrupadores (NÃO precisa preencher)

**IMPORTANTE**: Somente campos tipo MONEY precisam de dados!

### Passo 2: Criar Colunas de Meses

Para cada campo MONEY, adicione 36 colunas (3 anos × 12 meses):

```
jan_2022, fev_2022, mar_2022, abr_2022, mai_2022, jun_2022,
jul_2022, ago_2022, set_2022, out_2022, nov_2022, dez_2022,
jan_2023, fev_2023, ... dez_2023,
jan_2024, fev_2024, ... dez_2024
```

### Passo 3: Formato dos Valores

**CRÍTICO**: Valores devem estar em CENTAVOS (string)

| Valor Real      | Valor no CSV |
|----------------|--------------|
| R$ 1.500,00    | 150000       |
| R$ 25.000,00   | 2500000      |
| R$ 350,50      | 35050        |
| R$ 0,00        | 0            |

### Passo 4: Estrutura Final

```csv
semantic_key,label,field_type,jan_2022,fev_2022,...,dez_2024
pao_frances,Pão Francês,MONEY,500000,520000,...,850000
bolo_simples,Bolo Simples,MONEY,350000,360000,...,625000
paes_e_salgados,Pães e Salgados,CALCULATED,,,
```

**Nota**: Campos CALCULATED/COMPOSITE ficam vazios - serão calculados pelo sistema!

### Passo 5: Adicionar Coluna de Vinculação com Relatórios

Você pode adicionar uma coluna extra chamada `relatorio_vinculo` para documentar onde cada campo aparece:

```csv
semantic_key,label,field_type,relatorio_vinculo,jan_2022,...
pao_frances,Pão Francês,MONEY,DRE - Receita Bruta,500000,...
cmv,CMV,MONEY,DRE - Custo dos Produtos Vendidos,300000,...
aluguel,Aluguel,MONEY,DRE - Despesas Operacionais,250000,...
```

## Exemplo Prático

Ver arquivo: `EXEMPLO_DADOS_HISTORICOS.csv`

## Importação no Sistema

Após criar os arquivos com dados históricos, envie para importação via:

1. **Opção 1**: Script SQL (mais rápido)
2. **Opção 2**: API de importação em lote
3. **Opção 3**: Interface web (upload de CSV)

## Campos que NÃO Precisam de Dados

Os seguintes campos são calculados automaticamente:
- Todos os campos tipo `CALCULATED`
- Todos os campos tipo `COMPOSITE`
- Campos `total_*` (ex: total_recebimentos, total_pagamentos)

## Dúvidas Frequentes

**Q: Preciso preencher campos CALCULATED?**
A: NÃO! O sistema calcula automaticamente somando os filhos.

**Q: Como funciona a hierarquia?**
A: Campos filhos (com parent_semantic_key) somam para o pai automaticamente.

**Q: Posso ter meses sem dados?**
A: Sim! Deixe o valor como 0 (zero).

**Q: E se eu renomear um campo depois?**
A: Sem problema! O semantic_key permanece o mesmo, garantindo que os cálculos funcionem.
