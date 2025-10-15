# Parâmetros de População de Dados - HiAto Panificação

Este documento contém TODOS os parâmetros necessários para popular os dados históricos do tenant HiAto (Panificação) de forma consistente e realista.

---

## 1. VALORES BASE E CRESCIMENTO

**Receita Mensal Base Inicial (Jan/2020)**: R$ 150.000

**Crescimento Total (60 meses)**: 1.5x a 2.5x (aleatório entre esses valores, aplicado gradualmente)

**Variações Mensais Realistas**:
- 70% dos meses: variação pequena (±3% a ±8%)
- 20% dos meses: variação média (±10% a ±15%)
- 10% dos meses: variação expressiva (±20% a ±30%)

---

## 2. ESTRUTURA FINANCEIRA

**Margens e Custos Padrão**:
- **Margem de Contribuição**: 47%
- **CMV (Custo Mercadoria Vendida)**: 33% da receita bruta
- **Despesas Fixas**: 28% da receita bruta
- **Comissões**: 5% da receita bruta
- **Impostos sobre vendas**: 15% da receita bruta

---

## 3. ABA RECEITAS

### 3.1 Receitas de Vendas (Categorias de Produtos)

**Distribuição**: cada categoria recebe 15-25% da receita total

1. **Pães e Salgados** (24% da receita)
   - Pão Francês
   - Pão de Forma
   - Salgados Fritos

2. **Bolos e Tortas** (22% da receita)
   - Bolo Simples
   - Bolo Decorado
   - Tortas

3. **Confeitaria Fina** (19% da receita)

4. **Bebidas** (18% da receita)

5. **Outros Produtos** (17% da receita)

**Total Receitas de Vendas**: 100% da receita bruta

### 3.2 Deduções da Receita Bruta

- **Impostos sobre vendas**: 15% da receita bruta
- **Devoluções/Cancelamentos**: 2% da receita bruta
- **Descontos concedidos**: 3% da receita bruta
- **TOTAL DEDUÇÕES**: 20% da receita bruta

**Fórmula**:
```
Receita Líquida = Receita Bruta - (Impostos 15% + Devoluções 2% + Descontos 3%)
Receita Líquida = Receita Bruta × 0.80
```

### 3.3 Receitas Não Operacionais

**Base de cálculo**: 8% da receita líquida

**Distribuição**:
- Juros Cobrados: 50% das receitas não operacionais
- Multas Cobradas: 20% das receitas não operacionais
- Outras Receitas Não Op.: 30% das receitas não operacionais

---

## 4. ABA DESPESAS

### 4.1 Centros de Custo (8 centros)

- **FIN** - Financeiro
- **COM** - Comercial
- **PROD** - Produção
- **LOG** - Logística
- **EST** - Estoque
- **COMP** - Compras
- **GER** - Gerência
- **PAT** - Pátio

### 4.2 Distribuição de Despesas Operacionais

**Base de cálculo total**: 28% da receita bruta

#### Salários (maior despesa operacional)
- PROD: 35%
- COM: 18%
- FIN: 12%
- GER: 10%
- LOG: 8%
- EST: 7%
- COMP: 6%
- PAT: 4%

#### Aluguel
- PROD: 40%
- COM: 15%
- LOG: 10%
- EST: 10%
- FIN: 10%
- COMP: 5%
- GER: 5%
- PAT: 5%

#### Energia Elétrica
- PROD: 60%
- LOG: 8%
- EST: 8%
- GER: 7%
- FIN: 5%
- COM: 5%
- PAT: 5%
- COMP: 2%

#### Água e Esgoto
- PROD: 70%
- FIN: 5%
- COM: 5%
- LOG: 5%
- EST: 5%
- GER: 5%
- PAT: 3%
- COMP: 2%

#### Manutenção e Reparos
- PROD: 70%
- LOG: 10%
- EST: 10%
- GER: 5%
- PAT: 5%

#### Telefone/Internet
- COM: 30%
- FIN: 15%
- COMP: 15%
- PROD: 10%
- LOG: 10%
- GER: 10%
- EST: 5%
- PAT: 5%

#### Material de Escritório
- COM: 20%
- GER: 20%
- FIN: 15%
- COMP: 15%
- LOG: 10%
- EST: 10%
- PROD: 5%
- PAT: 5%

#### Marketing e Publicidade
- COM: 90%
- GER: 10%

#### Combustível
- LOG: 50%
- COM: 30%
- PROD: 10%
- GER: 10%

#### Despesas Administrativas
- GER: 40%
- FIN: 30%
- COMP: 20%
- COM: 10%

### 4.3 Despesas Não Operacionais

**Base de cálculo**: 5% da receita bruta

**Distribuição**:
- Juros Pagos: 60%
- Multas Pagas: 15%
- Outras Despesas Não Op.: 25%

---

## 5. ABA CAIXA/BANCOS

**Base de cálculo**: 30% da receita mensal

**Distribuição**:
- Banco do Brasil CC: 50%
- Itaú CC: 35%
- Caixa Loja: 15%

---

## 6. ABA CONTAS A RECEBER CP (Curto Prazo)

**Base de cálculo**: 35% da receita mensal

**Descrição**: Clientes diversos (prazo médio 30 dias)

---

## 7. ABA CONTAS A RECEBER LP (Longo Prazo)

**Base de cálculo**: 8% da receita mensal

**Descrição**: Valores a receber acima de 12 meses

---

## 8. ABA CONTAS A PAGAR CP (Curto Prazo)

**Base de cálculo**: 45% das despesas totais

**Distribuição**:
- Fornecedores: 65%
- Impostos a pagar: 35%

---

## 9. ABA CONTAS A PAGAR LP (Longo Prazo)

**Base de cálculo**: 1.5x a receita mensal

**Descrição**: Financiamentos de longo prazo

---

## 10. ABA ESTOQUES

**Base de cálculo**: 20% da receita mensal

**Distribuição**:
- Matéria-prima: 60%
- Produtos acabados: 40%

---

## 11. ABA IMOBILIZADO

**Base de cálculo**: 3x a receita mensal

**Distribuição**:
- Equipamentos: 50%
- Móveis e Utensílios: 20%
- Veículos: 20%
- Obras e Reformas: 10%

---

## 12. ABA FOLHA

**Base**: Usar detalhamento dos 8 centros de custo (salários já calculados na seção 4.2)

**Observação**: Os valores de salários por centro de custo já foram definidos na distribuição de despesas operacionais.

---

## 13. ABA ENCARGOS

**Base de cálculo**: 75% da folha de pagamento total

**Distribuição**:
- INSS Patronal: 40%
- FGTS: 25%
- Outros encargos (13º, férias, etc.): 35%

---

## EXEMPLO DE CÁLCULO - SETEMBRO/2024

Para um período no mês 57 de 60 (Setembro/2024), com crescimento de 2.37x:

### Receitas
- Receita Bruta: R$ 150.000 × 2.37 = **R$ 355.500**
- (-) Deduções (20%): R$ 71.100
- **Receita Líquida**: **R$ 284.400**
- (+) Receitas Não Op. (8% da líquida): R$ 22.752
- **Receita Total**: **R$ 307.152**

### Produtos (sobre R$ 355.500)
- Pães e Salgados (24%): R$ 85.320
- Bolos e Tortas (22%): R$ 78.210
- Confeitaria Fina (19%): R$ 67.545
- Bebidas (18%): R$ 63.990
- Outros Produtos (17%): R$ 60.435

### Despesas
- CMV (33% da bruta): R$ 117.315
- Despesas Operacionais (28% da bruta): R$ 99.540
- Despesas Não Op. (5% da bruta): R$ 17.775
- **Despesas Totais**: **R$ 234.630**

### Resultado
- **Lucro Líquido**: R$ 307.152 - R$ 234.630 = **R$ 72.522**
- **Margem**: 23.6%

---

## NOTAS IMPORTANTES

1. **Valores em Centavos**: Todos os valores devem ser armazenados em centavos (string) no banco de dados
2. **Input do Usuário**: Usuário digita em REAIS (ex: 100 = R$ 100,00), sistema converte para centavos (10000)
3. **Campos CALCULATED**: Não recebem valores diretamente, apenas somam seus filhos MONEY
4. **Campos COMPOSITE**: Somam automaticamente todos os filhos (CALCULATED + MONEY)
5. **Hierarquia**: Máximo 3 níveis (COMPOSITE → CALCULATED → MONEY)

---

## REFERÊNCIA RÁPIDA - FÓRMULAS

```javascript
// Crescimento mensal
const monthIndex = periodoAtual - periodoInicial; // 0 a 59
const crescimentoTotal = random(1.5, 2.5);
const crescimentoMensal = Math.pow(crescimentoTotal, 1/60);
const receitaBruta = 150000 * Math.pow(crescimentoMensal, monthIndex);

// Variação realista
const tipoVariacao = random(1, 100);
if (tipoVariacao <= 70) {
  variacao = random(-8, 8); // ±3% a ±8%
} else if (tipoVariacao <= 90) {
  variacao = random(-15, 15); // ±10% a ±15%
} else {
  variacao = random(-30, 30); // ±20% a ±30%
}

// Aplicar variação
receitaFinal = receitaBruta * (1 + variacao/100);
```

---

**Última atualização**: Outubro 2025
**Tenant**: HiAto (051324c4-3537-4772-8743-f5b4ed3e3519)
**Template**: Panificação (636ed607-0565-4025-97f6-59d67c76c42c)
