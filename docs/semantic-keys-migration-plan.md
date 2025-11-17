# Plano de Migração: Semantic Keys Específicos → Genéricos

## 🎯 Objetivo
Transformar semantic keys específicos por negócio em genéricos escaláveis para qualquer tipo de empresa.

---

## 📋 Convenção de Nomenclatura Genérica

### Regras de Formação

#### **CAMPOS LEAF (MONEY)** - Recebem entrada manual do usuário
```
Padrão: {categoria}_{subcategoria}_{numero}

Exemplos:
- caixa_1, caixa_2, caixa_3
- banco_conta_1, banco_conta_2
- receita_produto_1, receita_produto_2
- despesa_operacional_1
```

#### **CAMPOS COMPOSITE** - Agrupam campos filhos hierarquicamente
```
Padrão: grupo_{categoria}_{numero}

Exemplos:
- grupo_receitas_vendas
- grupo_despesa_op
- grupo_produto_1
- grupo_estoque_1
```

#### **CAMPOS CALCULATED** - Calculam soma de filhos MONEY
```
Padrão: total_{categoria}_{subcategoria} OU calc_{descricao}

Exemplos:
- total_receber_cp (Total Contas a Receber CP)
- total_pagar_lp (Total Contas a Pagar LP)
- total_impostos_venda
- calc_lucro_bruto (se for cálculo complexo)
```

#### **CAMPOS TOTAL/FINAL** - Totais finais de seções
```
Padrão: total_{categoria} (sem subcategoria)

Exemplos:
- total_caixas
- total_despesas
- total_ativo
- total_passivo
```

### Resumo da Hierarquia
```
LEAF (MONEY)           → {categoria}_{subcategoria}_{n}
COMPOSITE (agrupador)  → grupo_{categoria}_{n}
CALCULATED (soma)      → total_{categoria}_{subcategoria}
TOTAL FINAL            → total_{categoria}
```

---

## 🔄 Mapeamento de Migração Completo

### CAIXA_BANCOS (18 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| caixa_principal | caixa_1 | MONEY | Caixa Principal | LEAF |
| caixa_cofre | caixa_2 | MONEY | Caixa Cofre | LEAF |
| caixa_loja_1 | caixa_3 | MONEY | Caixa Loja 1 | LEAF |
| caixa_loja_2 | caixa_4 | MONEY | Caixa Loja 2 | LEAF |
| caixa_1 | caixa_5 | MONEY | Caixa 5 | LEAF |
| caixa_2 | caixa_6 | MONEY | Caixa 6 | LEAF |
| cc_bradesco | banco_conta_1 | MONEY | Banco Bradesco CC | LEAF |
| cc_itau | banco_conta_2 | MONEY | Banco Itaú CC | LEAF |
| cc_santander | banco_conta_3 | MONEY | Banco Santander CC | LEAF |
| banco_do_brasil | grupo_banco_1 | COMPOSITE | Banco do Brasil (Grupo) | COMPOSITE |
| banco_bradesco | grupo_banco_2 | COMPOSITE | Bradesco (Grupo) | COMPOSITE |
| banco_1 | banco_conta_4 | MONEY | Banco Conta 4 | LEAF |
| banco_2 | banco_conta_5 | MONEY | Banco Conta 5 | LEAF |
| baanco_3 | banco_conta_6 | MONEY | Banco Conta 6 | LEAF |
| aplicacao_santander | banco_aplicacao_1 | MONEY | Aplicação Santander | LEAF |
| aplicacao_bradesco | banco_aplicacao_2 | MONEY | Aplicação Bradesco | LEAF |
| aplicacao_itau | banco_aplicacao_3 | MONEY | Aplicação Itaú | LEAF |
| total_de_caixas | total_caixas_bancos | CALCULATED | Total Caixas e Bancos | TOTAL |

### CONTAS_RECEBER (9 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| cr_cp_clientes | receber_cp_cliente_1 | MONEY | Clientes (até 365 dias) | LEAF |
| cr_cp_inadimplentes | receber_cp_cliente_2 | MONEY | Clientes Inadimplentes | LEAF |
| cr_cp_emprestimos_concedidos | receber_cp_outro_1 | MONEY | Empréstimos Concedidos CP | LEAF |
| cr_cp_venda_de_imobilizado | receber_cp_outro_2 | MONEY | Venda de Imobilizado CP | LEAF |
| cr_lp_clientes | receber_lp_cliente_1 | MONEY | Clientes (+ de 365 dias) | LEAF |
| cr_lp_emprestimos_concedidos | receber_lp_outro_1 | MONEY | Empréstimos Concedidos LP | LEAF |
| cr_lp_venda_de_imobilizado | receber_lp_outro_2 | MONEY | Venda de Imobilizado LP | LEAF |
| contas_a_receber_curto_prazo_ate_365_dias | total_receber_cp | CALCULATED | Total Receber CP | CALCULATED |
| contas_a_receber_longo_prazo_de_365_dias | total_receber_lp | CALCULATED | Total Receber LP | CALCULATED |

### CONTAS_PAGAR (10 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| cp_cp_fornecedores | pagar_cp_fornecedor_1 | MONEY | Fornecedores (até 365 dias) | LEAF |
| cp_cp_emprest_financ | pagar_cp_emprestimo_1 | MONEY | Empréstimos/Financiamentos CP | LEAF |
| cp_cp_impostos_folha_de_pgt | pagar_cp_folha_1 | MONEY | Impostos/Folha CP | LEAF |
| cp_cp_atrasadas | pagar_cp_outro_1 | MONEY | Contas Atrasadas | LEAF |
| cp_lp_fornecedores | pagar_lp_fornecedor_1 | MONEY | Fornecedores (+ de 365 dias) | LEAF |
| cp_lp_emprest_financ | pagar_lp_emprestimo_1 | MONEY | Empréstimos/Financiamentos LP | LEAF |
| cp_lp_impostos | pagar_lp_imposto_1 | MONEY | Impostos LP | LEAF |
| cp_lp_impostos_folha_de_pgt | pagar_lp_folha_2 | MONEY | Impostos/Folha LP | LEAF |
| contas_a_pagar_curto_prazo_ate_365_dias | total_pagar_cp | CALCULATED | Total Pagar CP | CALCULATED |
| contas_a_pagar_longo_prazo_mais_de_365_dias | total_pagar_lp | CALCULATED | Total Pagar LP | CALCULATED |

### RECEITAS (41 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| bolo_simples | receita_produto_1 | MONEY | Produto 1 | LEAF |
| bolo_decorado | receita_produto_2 | MONEY | Produto 2 | LEAF |
| brigadeiros_gourmet | receita_produto_3 | MONEY | Produto 3 | LEAF |
| docinhos_finos | receita_produto_4 | MONEY | Produto 4 | LEAF |
| macarons | receita_produto_5 | MONEY | Produto 5 | LEAF |
| pao_frances | receita_produto_6 | MONEY | Produto 6 | LEAF |
| pao_de_forma | receita_produto_7 | MONEY | Produto 7 | LEAF |
| pizzas | receita_produto_8 | MONEY | Produto 8 | LEAF |
| tortas | receita_produto_9 | MONEY | Produto 9 | LEAF |
| quiches_e_empadas | receita_produto_10 | MONEY | Produto 10 | LEAF |
| salgados_fritos | receita_produto_11 | MONEY | Produto 11 | LEAF |
| sanduiches | receita_produto_12 | MONEY | Produto 12 | LEAF |
| cafe_expresso | receita_produto_13 | MONEY | Produto 13 | LEAF |
| refrigerantes | receita_produto_14 | MONEY | Produto 14 | LEAF |
| sucos_naturais | receita_produto_15 | MONEY | Produto 15 | LEAF |
| produto_1_1 | receita_produto_16 | MONEY | Produto 16 | LEAF |
| produto_1_2 | receita_produto_17 | MONEY | Produto 17 | LEAF |
| produto_1_3 | receita_produto_18 | MONEY | Produto 18 | LEAF |
| produto_2_1 | receita_produto_19 | MONEY | Produto 19 | LEAF |
| produto_2_2 | receita_produto_20 | MONEY | Produto 20 | LEAF |
| produto_2_3 | receita_produto_21 | MONEY | Produto 21 | LEAF |
| juros_cobrados | receita_nao_op_1 | MONEY | Juros Cobrados | LEAF |
| multas_cobradas | receita_nao_op_2 | MONEY | Multas Cobradas | LEAF |
| outras_receitas_nao_operacionais | receita_nao_op_3 | MONEY | Outras Receitas Não Op | LEAF |
| descontos_concedidos | receita_deducao_1 | MONEY | Descontos Concedidos | LEAF |
| devolucoes_de_vendas | receita_deducao_2 | MONEY | Devoluções | LEAF |
| impostos_sobre_venda | receita_deducao_3 | MONEY | Impostos s/ Venda (RECEITAS tab) | LEAF |
| bolos_e_tortas | grupo_produto_1 | CALCULATED | Bolos e Tortas | COMPOSITE |
| confeitaria_fina | grupo_produto_2 | CALCULATED | Confeitaria Fina | COMPOSITE |
| paes_e_salgados | grupo_produto_3 | CALCULATED | Pães e Salgados | COMPOSITE |
| bebidas | grupo_produto_4 | CALCULATED | Bebidas | COMPOSITE |
| outros_produtos | grupo_produto_5 | CALCULATED | Outros Produtos | COMPOSITE |
| categoria_01 | grupo_produto_6 | CALCULATED | Categoria 1 | COMPOSITE |
| categoria_02 | grupo_produto_7 | CALCULATED | Categoria 2 | COMPOSITE |
| categoria_03 | grupo_produto_8 | CALCULATED | Categoria 3 | COMPOSITE |
| categoria_04 | grupo_produto_9 | CALCULATED | Categoria 4 | COMPOSITE |
| categoria_05 | grupo_produto_10 | CALCULATED | Categoria 5 | COMPOSITE |
| receitas_de_vendas (COMPOSITE) | grupo_receitas_vendas | COMPOSITE | Receitas de Vendas | COMPOSITE |
| receitas_de_vendas (MONEY) | receita_produto_22 | MONEY | Receitas Vendas (legacy) | LEAF |
| receitas_nao_operacionais | grupo_receitas_nao_op | COMPOSITE | Receitas Não Operacionais | COMPOSITE |

### CUSTOS_VARIAVEIS (7 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| cmv | custo_cmv_1 | MONEY | CMV/CPV | LEAF |
| simples_nacional | custo_imposto_1 | MONEY | Simples Nacional | LEAF |
| icms | custo_imposto_2 | MONEY | ICMS | LEAF |
| pis | custo_imposto_3 | MONEY | PIS | LEAF |
| cofins | custo_imposto_4 | MONEY | COFINS | LEAF |
| comissoes_sobre_venda | custo_comissao_1 | MONEY | Comissões s/ Venda | LEAF |
| impostos_sobre_venda | total_impostos_venda | CALCULATED | Total Impostos s/ Venda | CALCULATED |

### DESPESAS (30 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| salarios_e_encargos | despesa_admin_1 | MONEY | Salários e Encargos | LEAF |
| despesas_administrativas | despesa_admin_2 | MONEY | Despesas Administrativas | LEAF |
| aluguel (MONEY) | despesa_operacional_1 | MONEY | Aluguel | LEAF |
| aluguel (currency) | despesa_operacional_2 | currency | Aluguel (legacy) | LEAF |
| energia_eletrica | despesa_operacional_3 | MONEY | Energia Elétrica | LEAF |
| agua_e_esgoto | despesa_operacional_4 | MONEY | Água e Esgoto | LEAF |
| telefone_e_internet | despesa_operacional_5 | MONEY | Telefone e Internet | LEAF |
| combustivel | despesa_operacional_6 | MONEY | Combustível | LEAF |
| manutencao_e_reparos | despesa_operacional_7 | MONEY | Manutenção e Reparos | LEAF |
| material_de_escritorio | despesa_operacional_8 | MONEY | Material de Escritório | LEAF |
| marketing_e_publicidade | despesa_comercial_1 | MONEY | Marketing e Publicidade | LEAF |
| juros_pagos | despesa_nao_op_1 | MONEY | Juros Pagos | LEAF |
| multas_pagas | despesa_nao_op_2 | MONEY | Multas Pagas | LEAF |
| outras_despesas_nao_operacionais | despesa_nao_op_3 | MONEY | Outras Despesas Não Op | LEAF |
| despesa_01 | despesa_operacional_9 | MONEY | Despesa 01 | LEAF |
| despesa_02 | despesa_operacional_10 | MONEY | Despesa 02 | LEAF |
| despesa_03 | despesa_operacional_11 | MONEY | Despesa 03 | LEAF |
| despesa_04 | despesa_operacional_12 | MONEY | Despesa 04 | LEAF |
| despesa_05 | despesa_operacional_13 | MONEY | Despesa 05 | LEAF |
| despesa_06 | despesa_operacional_14 | MONEY | Despesa 06 | LEAF |
| despesa_07 | despesa_operacional_15 | MONEY | Despesa 07 | LEAF |
| despesa_08 | despesa_operacional_16 | MONEY | Despesa 08 | LEAF |
| despesa_09 | despesa_operacional_17 | MONEY | Despesa 09 | LEAF |
| despesa_10 | despesa_operacional_18 | MONEY | Despesa 10 | LEAF |
| salarios (currency) | despesa_admin_3 | currency | Salários (legacy) | LEAF |
| energia (currency) | despesa_operacional_19 | currency | Energia (legacy) | LEAF |
| despesas_operacionais | grupo_despesa_op | COMPOSITE | Despesas Operacionais | COMPOSITE |
| despesas_nao_operacionais | grupo_despesa_nao_op | COMPOSITE | Despesas Não Operacionais | COMPOSITE |
| despesas_totais | total_despesas | calculated | Total Despesas | TOTAL |

### ESTOQUES (32 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| farinha_de_trigo | estoque_materia_prima_1 | MONEY | Matéria-Prima 1 | LEAF |
| farinha_integral | estoque_materia_prima_2 | MONEY | Matéria-Prima 2 | LEAF |
| acucar_cristal | estoque_materia_prima_3 | MONEY | Matéria-Prima 3 | LEAF |
| acucar_refinado | estoque_materia_prima_4 | MONEY | Matéria-Prima 4 | LEAF |
| leite_integral | estoque_materia_prima_5 | MONEY | Matéria-Prima 5 | LEAF |
| ovos | estoque_materia_prima_6 | MONEY | Matéria-Prima 6 | LEAF |
| manteiga | estoque_materia_prima_7 | MONEY | Matéria-Prima 7 | LEAF |
| margarina | estoque_materia_prima_8 | MONEY | Matéria-Prima 8 | LEAF |
| fermento_biologico | estoque_materia_prima_9 | MONEY | Matéria-Prima 9 | LEAF |
| ingredientes_especiais | estoque_materia_prima_10 | MONEY | Matéria-Prima 10 | LEAF |
| embalagens | estoque_outro_1 | MONEY | Embalagens | LEAF |
| material_de_limpeza | estoque_outro_2 | MONEY | Material de Limpeza | LEAF |
| item_a1 | estoque_produto_acabado_1 | MONEY | Produto Acabado 1 | LEAF |
| item_a2 | estoque_produto_acabado_2 | MONEY | Produto Acabado 2 | LEAF |
| item_a3 | estoque_produto_acabado_3 | MONEY | Produto Acabado 3 | LEAF |
| item_b1 | estoque_produto_acabado_4 | MONEY | Produto Acabado 4 | LEAF |
| item_b2 | estoque_produto_acabado_5 | MONEY | Produto Acabado 5 | LEAF |
| item_b3 | estoque_produto_acabado_6 | MONEY | Produto Acabado 6 | LEAF |
| item_c1 | estoque_produto_acabado_7 | MONEY | Produto Acabado 7 | LEAF |
| item_c2 | estoque_produto_acabado_8 | MONEY | Produto Acabado 8 | LEAF |
| item_c3 | estoque_produto_acabado_9 | MONEY | Produto Acabado 9 | LEAF |
| item_d1 | estoque_produto_acabado_10 | MONEY | Produto Acabado 10 | LEAF |
| item_d2 | estoque_produto_acabado_11 | MONEY | Produto Acabado 11 | LEAF |
| item_d3 | estoque_produto_acabado_12 | MONEY | Produto Acabado 12 | LEAF |
| farinhas_e_graos | grupo_estoque_1 | CALCULATED | Farinhas e Grãos | COMPOSITE |
| acucares_e_gorduras | grupo_estoque_2 | CALCULATED | Açúcares e Gorduras | COMPOSITE |
| laticinios_e_ovos | grupo_estoque_3 | CALCULATED | Laticínios e Ovos | COMPOSITE |
| outros_insumos | grupo_estoque_4 | CALCULATED | Outros Insumos | COMPOSITE |
| categoria_a | grupo_estoque_5 | CALCULATED | Categoria A | COMPOSITE |
| categoria_b | grupo_estoque_6 | CALCULATED | Categoria B | COMPOSITE |
| categoria_c | grupo_estoque_7 | CALCULATED | Categoria C | COMPOSITE |
| categoria_d | grupo_estoque_8 | CALCULATED | Categoria D | COMPOSITE |

### IMOBILIZADO (24 campos)

| Semantic Key Atual | Novo Semantic Key | Tipo | Label Sugerido | Hierarquia |
|-------------------|-------------------|------|----------------|------------|
| utilitario | imobilizado_veiculo_1 | MONEY | Utilitário | LEAF |
| van_de_entregas | imobilizado_veiculo_2 | MONEY | Van de Entregas | LEAF |
| moto_delivery | imobilizado_veiculo_3 | MONEY | Moto Delivery | LEAF |
| batedeira_industrial | imobilizado_maquina_1 | MONEY | Batedeira Industrial | LEAF |
| forno_industrial | imobilizado_maquina_2 | MONEY | Forno Industrial | LEAF |
| masseira | imobilizado_maquina_3 | MONEY | Masseira | LEAF |
| freezers_e_refrigeradores | imobilizado_maquina_4 | MONEY | Freezers/Refrigeradores | LEAF |
| balcoes_de_atendimento | imobilizado_movel_1 | MONEY | Balcões de Atendimento | LEAF |
| estantes_e_prateleiras | imobilizado_movel_2 | MONEY | Estantes e Prateleiras | LEAF |
| item_1_1 | imobilizado_outro_1 | MONEY | Item 1.1 | LEAF |
| item_1_2 | imobilizado_outro_2 | MONEY | Item 1.2 | LEAF |
| item_1_3 | imobilizado_outro_3 | MONEY | Item 1.3 | LEAF |
| item_2_1 | imobilizado_outro_4 | MONEY | Item 2.1 | LEAF |
| item_2_2 | imobilizado_outro_5 | MONEY | Item 2.2 | LEAF |
| item_2_3 | imobilizado_outro_6 | MONEY | Item 2.3 | LEAF |
| item_3_1 | imobilizado_outro_7 | MONEY | Item 3.1 | LEAF |
| item_3_2 | imobilizado_outro_8 | MONEY | Item 3.2 | LEAF |
| item_3_3 | imobilizado_outro_9 | MONEY | Item 3.3 | LEAF |
| veiculos | grupo_imobilizado_1 | CALCULATED | Veículos | COMPOSITE |
| equipamentos_de_producao | grupo_imobilizado_2 | CALCULATED | Equipamentos de Produção | COMPOSITE |
| moveis_e_utensilios | grupo_imobilizado_3 | CALCULATED | Móveis e Utensílios | COMPOSITE |
| grupo_1 | grupo_imobilizado_4 | CALCULATED | Grupo 1 | COMPOSITE |
| grupo_2 | grupo_imobilizado_5 | CALCULATED | Grupo 2 | COMPOSITE |
| grupo_3 | grupo_imobilizado_6 | CALCULATED | Grupo 3 | COMPOSITE |

---

## 📊 Estatísticas de Cobertura

### Resumo Geral
- **Total de campos analisados**: 171 ✅
- **Campos MONEY**: 124
- **Campos CALCULATED**: 35
- **Campos COMPOSITE**: 9
- **Campos currency (legacy)**: 3
- **Cobertura**: 100% ✅

### Por TAB
| TAB | Total | LEAF | COMPOSITE | CALCULATED | TOTAL |
|-----|-------|------|-----------|------------|-------|
| CAIXA_BANCOS | 18 | 14 | 2 | 1 | 1 |
| CONTAS_RECEBER | 9 | 7 | 0 | 2 | 0 |
| CONTAS_PAGAR | 10 | 8 | 0 | 2 | 0 |
| RECEITAS | 41 | 25 | 13 | 0 | 0 |
| CUSTOS_VARIAVEIS | 7 | 6 | 0 | 1 | 0 |
| DESPESAS | 30 | 23 | 2 | 0 | 1 |
| ESTOQUES | 32 | 24 | 8 | 0 | 0 |
| IMOBILIZADO | 24 | 18 | 6 | 0 | 0 |

---

## ⚠️ Campos Faltantes para Balanço Patrimonial

### CRÍTICOS - Obrigatórios (bloqueiam Balanço)
Estes campos são obrigatórios conforme estrutura contábil do Balanço:

1. **Imóveis** (`imobilizado_imovel_1`) - MONEY
   - Justificativa: Linha 2.1.4.1 do Balanço (Ativo Não Circulante > Imobilizado)
   - Impacto: Sem este campo, a linha "Imóveis" aparece vazia

2. **Depreciação Acumulada** (`imobilizado_depreciacao`) - CALCULATED
   - Justificativa: Linha 2.1.4.8 do Balanço (redutora do Imobilizado)
   - Impacto: Valor contábil do ativo fica incorreto (não diminui depreciação)
   - Fórmula: Soma de todas as depreciações de imobilizados

3. **Capital Social** (`patrimonio_capital_1`) - MONEY
   - Justificativa: Linha 2.2.1.1 do Balanço (Patrimônio Líquido)
   - Impacto: Balanço fica desbalanceado (Ativo ≠ Passivo + PL)

4. **Lucros/Prejuízos Acumulados** (`patrimonio_lucros_acumulados`) - CALCULATED
   - Justificativa: Linha 2.2.1.3 do Balanço
   - Impacto: Balanço não fecha (PL incompleto)
   - Fórmula: Resultado acumulado de períodos anteriores + resultado do período atual

### IMPORTANTES - Recomendados (melhoram completude)

5. **Equipamentos de TI** (`imobilizado_ti_1`) - MONEY
   - Justificativa: Categoria relevante para empresas modernas
   - Impacto: Classificação incompleta de ativos (TI fica em "Outros")

6. **Reservas de Lucros** (`patrimonio_reservas_1`) - MONEY
   - Justificativa: Linha 2.2.1.2 do Balanço (comum em empresas com lucro)
   - Impacto: Classificação incompleta do PL

### Prioridade de Implementação
1. **Fase Imediata** (bloqueantes): 1, 2, 3, 4
2. **Fase Seguinte** (importantes): 5, 6

---

## 🎯 Próximos Passos

1. ✅ **FASE 1 COMPLETA** - Documento revisado com 100% de cobertura
2. ⏭️ **FASE 2** - Criar tabela `balance_sheet_field_mapping`
3. ⏭️ **FASE 3** - Script de migração SQL (com backup)
4. ⏭️ **FASE 4** - Refatorar código do Balanço
5. ⏭️ **FASE 5** - Refatorar código do DRE
6. ⏭️ **FASE 6** - Atualizar criação automática de semantic keys
7. ⏭️ **FASE 7** - Recriar dados de teste
8. ⏭️ **FASE 8** - Testes completos
9. ⏭️ **FASE 9** - Documentação final

---

## 🔍 Notas Técnicas

### Campos Legacy (currency)
- **aluguel**, **salarios**, **energia** aparecem como `currency` (tipo antigo)
- Serão migrados para `MONEY` mantendo seus dados
- Servem de exemplo de evolução do sistema

### Campos Duplicados
- `receitas_de_vendas` existe como COMPOSITE e MONEY (2 registros)
- `impostos_sobre_venda` existe em RECEITAS e CUSTOS_VARIAVEIS
- Ambos serão tratados no mapeamento mantendo distinção clara

### Hierarquia de Namespace
- `grupo_*` → Sempre COMPOSITE/CALCULATED (nunca MONEY)
- `total_*` → Sempre CALCULATED (soma de filhos)
- `{cat}_{subcat}_{n}` → Sempre MONEY (entrada manual)

Esta separação garante que não haverá colisão entre campos leaf e composites.
