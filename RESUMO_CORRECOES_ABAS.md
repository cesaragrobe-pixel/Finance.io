# 📋 RESUMO DAS CORREÇÕES DE NOMES DAS ABAS

## ✅ O QUE FOI CORRIGIDO

### Arquivos Backend
1. **server/semantic-keys-mapping.ts** ✅ ATUALIZADO
   - Total de campos: 112 (91 MONEY + 19 CALCULATED + 2 COMPOSITE)
   - Todos os nomes de abas corrigidos

### Arquivos Excel
2. **template-dados-financeiros.xlsx** ✅ RECRIADO
   - 91 campos MONEY × 47 meses (Jan/2022 - Nov/2025)
   - Nomes corretos das 10 abas

3. **semantic-keys-referencia.xlsx** ✅ RECRIADO
   - 2 planilhas: Todos os campos + Somente MONEY
   - Referência completa com nomes corretos

## ⚠️ ARQUIVOS QUE AINDA PRECISAM SER ATUALIZADOS

### Frontend (client/src/pages/)
1. **EditTemplatePage.tsx** - Linha 26
   - Tem: `{ key: "VENDAS", label: "Vendas" }`
   - Deve ser: `{ key: "RECEITAS", label: "Receitas" }`

2. **DREPage.tsx** - Múltiplas referências
   - Textos de exibição usando "VENDAS" (linhas 827, 839, 885, 934, 946, 1111, 1114)
   - São apenas labels visuais - menos crítico

### Scripts de Migração (server/)
Os seguintes arquivos contêm referências aos nomes antigos, mas são scripts descartáveis:
- server/apply-template-to-periods.ts
- server/seed-historical-data.ts
- server/apply-receitas-structure-to-periods.ts
- server/fix-receitas-hierarchy.ts
- server/restructure-receitas-template.ts
- server/rename-template-fields.ts

**Decisão:** Esses scripts não precisam ser corrigidos se não forem mais utilizados.

## 📊 NOMES CORRETOS DAS 10 ABAS

| # | Nome Correto | Campos | Nome Antigo (INCORRETO) |
|---|-------------|--------|-------------------------|
| 1 | RECEITAS | 14 | VENDAS ❌ |
| 2 | CUSTOS_VARIAVEIS | 7 | CUSTOS_SERVICOS ❌ |
| 3 | DESPESAS | 10 | DESPESAS_OPERACIONAIS ❌ |
| 4 | ESTOQUES | 16 | ATIVO_PASSIVO ❌ |
| 5 | IMOBILIZADO | 12 | ATIVO_PASSIVO ❌ |
| 6 | CAIXA_BANCOS | 9 | ATIVO_PASSIVO ❌ |
| 7 | CONTAS_RECEBER | 9 | ATIVO_PASSIVO ❌ |
| 8 | CONTAS_PAGAR | 9 | ATIVO_PASSIVO ❌ |
| 9 | RECEBIMENTOS | 10 | ✅ (correto) |
| 10 | PAGAMENTOS | 16 | ✅ (correto) |

## 🎯 PRÓXIMOS PASSOS

1. ✅ **CONCLUÍDO**: Corrigir semantic-keys-mapping.ts
2. ✅ **CONCLUÍDO**: Recriar arquivos Excel
3. ⏳ **PENDENTE**: Atualizar EditTemplatePage.tsx (dropdown de abas)
4. ⏳ **OPCIONAL**: Atualizar labels visuais em DREPage.tsx
5. ⏳ **DECISÃO**: Determinar se scripts de migração devem ser corrigidos ou removidos

## 💡 IMPACTO NO BANCO DE DADOS

**NENHUM IMPACTO!** 

Os nomes das abas são armazenados como strings no campo `tab` da tabela `manual_fields`. 
Como você zerou o banco recentemente, não há dados antigos que precisem ser migrados.
