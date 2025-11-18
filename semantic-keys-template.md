# 📋 SEMANTIC KEYS - TEMPLATE PARA DADOS REAIS

**Instruções:**
1. Para cada semantic key abaixo, forneça:
   - **Nome/Label**: Nome descritivo do campo (ex: "Pão Francês", "Aluguel Loja Centro")
   - **Valores mensais**: Janeiro/2022 até Novembro/2025 (em Reais)

---

## 📊 ABA: VENDAS (27 campos)

### Produtos (15 campos)
- `produto_1`: Nome: __________ | Valores: __________
- `produto_2`: Nome: __________ | Valores: __________
- `produto_3`: Nome: __________ | Valores: __________
- `produto_4`: Nome: __________ | Valores: __________
- `produto_5`: Nome: __________ | Valores: __________
- `produto_6`: Nome: __________ | Valores: __________
- `produto_7`: Nome: __________ | Valores: __________
- `produto_8`: Nome: __________ | Valores: __________
- `produto_9`: Nome: __________ | Valores: __________
- `produto_10`: Nome: __________ | Valores: __________
- `produto_11`: Nome: __________ | Valores: __________
- `produto_12`: Nome: __________ | Valores: __________
- `produto_13`: Nome: __________ | Valores: __________
- `produto_14`: Nome: __________ | Valores: __________
- `produto_15`: Nome: __________ | Valores: __________

### Deduções de Receita (2 campos)
- `deducao_receita_1`: Nome: Devoluções/Cancelamentos | Valores: __________
- `deducao_receita_2`: Nome: Descontos Concedidos | Valores: __________

### Impostos sobre Vendas (4 campos)
- `imposto_1`: Nome: Simples Nacional (ou principal) | Valores: __________
- `imposto_2`: Nome: ICMS / ISS | Valores: __________
- `imposto_3`: Nome: PIS | Valores: __________
- `imposto_4`: Nome: COFINS | Valores: __________

### Receitas Financeiras (3 campos)
- `receita_financeira_1`: Nome: Juros Recebidos | Valores: __________
- `receita_financeira_2`: Nome: Multas Recebidas | Valores: __________
- `receita_financeira_3`: Nome: Outras Receitas Não Operacionais | Valores: __________

### Totais Calculados (não precisa preencher - calculados automaticamente)
- `total_vendas` (CALCULATED)
- `total_deducoes` (CALCULATED)
- `total_impostos` (CALCULATED)

---

## 💰 ABA: CUSTOS_SERVICOS (7 campos)

- `custo_1`: Nome: CMV / Custo Produtos | Valores: __________
- `custo_2`: Nome: Comissões sobre Vendas | Valores: __________
- `custo_3`: Nome: __________ | Valores: __________
- `custo_4`: Nome: __________ | Valores: __________
- `custo_5`: Nome: __________ | Valores: __________
- `custo_6`: Nome: __________ | Valores: __________
- `total_custos` (CALCULATED)

---

## 📉 ABA: DESPESAS_OPERACIONAIS (15 campos)

### Despesas Fixas/Operacionais (10 campos)
- `despesa_1`: Nome: Aluguel | Valores: __________
- `despesa_2`: Nome: Salários / Folha | Valores: __________
- `despesa_3`: Nome: Água | Valores: __________
- `despesa_4`: Nome: Internet | Valores: __________
- `despesa_5`: Nome: Telefone | Valores: __________
- `despesa_6`: Nome: Material Escritório | Valores: __________
- `despesa_7`: Nome: Marketing / Propaganda | Valores: __________
- `despesa_8`: Nome: Manutenção | Valores: __________
- `despesa_9`: Nome: Seguros | Valores: __________
- `despesa_10`: Nome: Contabilidade / Advocacia | Valores: __________

### Despesas Adicionais (2 campos)
- `despesa_11`: Nome: Energia Elétrica | Valores: __________
- `despesa_12`: Nome: Salários (duplicado?) | Valores: __________

### Despesas Financeiras (3 campos)
- `despesa_financeira_1`: Nome: Juros Pagos | Valores: __________
- `despesa_financeira_2`: Nome: Multas Pagas | Valores: __________
- `despesa_financeira_3`: Nome: Outras Despesas Não Operacionais | Valores: __________

---

## 🏦 ABA: ATIVO_PASSIVO (63 campos)

### ATIVO CIRCULANTE

#### Disponibilidades - Caixa (6 campos)
- `caixa_1`: Nome: Caixa Principal | Valores: __________
- `caixa_2`: Nome: Caixa Loja 1 | Valores: __________
- `caixa_3`: Nome: Caixa Loja 2 | Valores: __________
- `caixa_4`: Nome: __________ | Valores: __________
- `caixa_5`: Nome: __________ | Valores: __________
- `caixa_6`: Nome: __________ | Valores: __________

#### Disponibilidades - Bancos (7 campos)
- `banco_1`: Nome: Conta Corrente Santander | Valores: __________
- `banco_2`: Nome: Conta Corrente Itaú | Valores: __________
- `banco_3`: Nome: Conta Corrente Bradesco | Valores: __________
- `banco_4`: Nome: __________ | Valores: __________
- `banco_5`: Nome: __________ | Valores: __________
- `banco_6`: Nome: __________ | Valores: __________
- `banco_7`: Nome: __________ | Valores: __________

#### Aplicações Financeiras (3 campos)
- `aplicacao_1`: Nome: Aplicação Santander | Valores: __________
- `aplicacao_2`: Nome: Aplicação Itaú | Valores: __________
- `aplicacao_3`: Nome: Aplicação Bradesco | Valores: __________

#### Contas a Receber - Curto Prazo (4 campos)
- `contas_receber_cp_1`: Nome: CR CP Clientes | Valores: __________
- `contas_receber_cp_2`: Nome: CR CP Inadimplentes | Valores: __________
- `contas_receber_cp_3`: Nome: CR CP Venda Imobilizado | Valores: __________
- `contas_receber_cp_4`: Nome: CR CP Empréstimos Concedidos | Valores: __________

#### Estoques (6 campos)
- `estoque_1`: Nome: Estoque Produtos Acabados | Valores: __________
- `estoque_2`: Nome: Estoque Matéria-Prima | Valores: __________
- `estoque_3`: Nome: Estoque Embalagens | Valores: __________
- `estoque_4`: Nome: __________ | Valores: __________
- `estoque_5`: Nome: __________ | Valores: __________
- `estoque_6`: Nome: __________ | Valores: __________

### ATIVO NÃO CIRCULANTE

#### Contas a Receber - Longo Prazo (3 campos)
- `contas_receber_lp_1`: Nome: CR LP Clientes | Valores: __________
- `contas_receber_lp_2`: Nome: CR LP Venda Imobilizado | Valores: __________
- `contas_receber_lp_3`: Nome: CR LP Empréstimos Concedidos | Valores: __________

#### Imobilizado (6 campos)
- `imobilizado_1`: Nome: Máquinas e Equipamentos | Valores: __________
- `imobilizado_2`: Nome: Móveis e Utensílios | Valores: __________
- `imobilizado_3`: Nome: Veículos | Valores: __________
- `imobilizado_4`: Nome: Imóveis | Valores: __________
- `imobilizado_5`: Nome: Computadores | Valores: __________
- `imobilizado_6`: Nome: Instalações | Valores: __________

### PASSIVO CIRCULANTE

#### Contas a Pagar - Curto Prazo (4 campos)
- `contas_pagar_cp_1`: Nome: CP CP Fornecedores | Valores: __________
- `contas_pagar_cp_2`: Nome: CP CP Atrasadas | Valores: __________
- `contas_pagar_cp_3`: Nome: CP CP Empréstimos/Financ. | Valores: __________
- `contas_pagar_cp_4`: Nome: CP CP Impostos/Folha | Valores: __________

### PASSIVO NÃO CIRCULANTE

#### Contas a Pagar - Longo Prazo (4 campos)
- `contas_pagar_lp_1`: Nome: CP LP Fornecedores | Valores: __________
- `contas_pagar_lp_2`: Nome: CP LP Empréstimos/Financ. | Valores: __________
- `contas_pagar_lp_3`: Nome: CP LP Impostos | Valores: __________
- `contas_pagar_lp_4`: Nome: CP LP Impostos/Folha | Valores: __________

### PATRIMÔNIO LÍQUIDO

#### Capital e Dividendos (6 campos)
- `capital_social`: Nome: Capital Social | Valores: __________
- `reservas`: Nome: Reservas de Lucros | Valores: __________
- `lucros_acumulados`: Nome: Lucros Acumulados | Valores: __________
- `dividendos_distribuir`: Nome: Dividendos a Distribuir | Valores: __________
- `categoria_pl_1`: Nome: __________ | Valores: __________
- `categoria_pl_2`: Nome: __________ | Valores: __________

### TOTAIS CALCULADOS (não precisa preencher)
- `total_caixa` (CALCULATED)
- `total_bancos` (CALCULATED)
- `total_aplicacoes` (CALCULATED)
- `total_disponibilidades` (COMPOSITE)
- `total_contas_receber_cp` (CALCULATED)
- `total_estoques` (CALCULATED)
- `total_ativo_circulante` (COMPOSITE)
- `total_contas_receber_lp` (CALCULATED)
- `total_imobilizado` (CALCULATED)
- `total_ativo_nao_circulante` (COMPOSITE)
- `total_ativo` (COMPOSITE)
- `total_contas_pagar_cp` (CALCULATED)
- `total_contas_pagar_lp` (CALCULATED)
- `total_patrimonio_liquido` (CALCULATED)
- `total_passivo` (COMPOSITE)

---

## 💵 ABA: RECEBIMENTOS (10 campos - Fluxo de Caixa)

- `recebimento_cliente_1`: Nome: Recebimentos de Clientes | Valores: __________
- `recebimento_venda_ativo_1`: Nome: Venda de Ativos/Imobilizado | Valores: __________
- `recebimento_emprestimo_1`: Nome: Empréstimos Tomados | Valores: __________
- `recebimento_capital_1`: Nome: Aporte de Capital | Valores: __________
- `recebimento_financeiro_1`: Nome: Rendimentos Financeiros | Valores: __________
- `recebimento_outro_1`: Nome: Outros Recebimentos 1 | Valores: __________
- `recebimento_outro_2`: Nome: Outros Recebimentos 2 | Valores: __________
- `recebimento_outro_3`: Nome: Outros Recebimentos 3 | Valores: __________
- `recebimento_outro_4`: Nome: Outros Recebimentos 4 | Valores: __________
- `total_recebimentos` (CALCULATED)

---

## 💸 ABA: PAGAMENTOS (16 campos - Fluxo de Caixa)

- `pagamento_fornecedor_1`: Nome: Pagamentos a Fornecedores | Valores: __________
- `pagamento_despesa_op_1`: Nome: Despesas Operacionais | Valores: __________
- `pagamento_tributo_1`: Nome: Impostos e Tributos | Valores: __________
- `pagamento_pessoal_1`: Nome: Folha de Pagamento | Valores: __________
- `pagamento_financeiro_1`: Nome: Juros e Encargos | Valores: __________
- `pagamento_investimento_1`: Nome: Compra de Imobilizado | Valores: __________
- `pagamento_dividendo_1`: Nome: Distribuição de Lucros | Valores: __________
- `pagamento_emprestimo_1`: Nome: Pagamento Empréstimo 1 | Valores: __________
- `pagamento_emprestimo_2`: Nome: Pagamento Empréstimo 2 | Valores: __________
- `pagamento_outro_1`: Nome: Outro Pagamento 1 | Valores: __________
- `pagamento_outro_2`: Nome: Outro Pagamento 2 | Valores: __________
- `pagamento_outro_3`: Nome: Outro Pagamento 3 | Valores: __________
- `total_pagamentos` (CALCULATED)

---

## 📝 OBSERVAÇÕES

1. **Valores em Reais**: Forneça os valores em Reais (ex: 15000.50)
2. **Períodos**: Janeiro/2022 até Novembro/2025 (46 meses)
3. **Formato sugerido**: Pode fornecer em Excel com colunas:
   - Coluna A: Semantic Key
   - Coluna B: Nome/Label
   - Colunas C-AZ: Jan/2022, Fev/2022, Mar/2022... Nov/2025

4. **Campos CALCULATED**: Não precisa preencher, são calculados automaticamente
5. **Campos opcionais**: Se não usar todos os 15 produtos, deixe em branco

