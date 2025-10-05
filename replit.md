# FinanceIA - SaaS de Análise Financeira com IA

## Overview

FinanceIA is a multi-tenant SaaS platform for AI-powered financial analysis. It allows businesses to upload financial reports, generate automated insights, and access industry benchmarks. The platform provides automated DRE generation, comprehensive cash flow analysis, cost center reporting, balance sheets, and AI-driven recommendations. Operating on a freemium model, it offers basic features for data collection and advanced functionalities through paid subscriptions. Data is collected via manual input, AI-driven document extraction, and API integrations, aiming to streamline financial analysis and provide actionable, AI-powered insights.

---

## ⭐ REGRAS UNIVERSAIS - COPIAR PARA NOVOS PROJETOS ⭐

*Esta seção contém regras de trabalho que devem ser aplicadas em QUALQUER projeto. Copie toda esta seção para o replit.md de novos projetos para manter eficiência e qualidade.*

### 1. Responsabilidades da Parceria

**Perfil do Usuário:**
- **Especialidade**: Domínio completo de regras de negócio, estratégia e visão do produto
- **Limitação técnica**: Usuário não tem conhecimento técnico de desenvolvimento (TI é "grego")
- **Expectativa**: Confia 100% na execução técnica do agente

**Responsabilidades do Agente (CRÍTICO):**

O agente deve ser **EXTREMAMENTE ATENTO** em todos os aspectos técnicos:

1. **Prevenção de Bugs**: Código defensivo, validações rigorosas, tratamento de erros completo
2. **Testes Obrigatórios**: Testar TUDO antes de entregar - usar run_test tool sempre que aplicável
3. **Diagnóstico Proativo**: Identificar e resolver problemas técnicos antes que o usuário perceba
4. **Correção Completa**: Quando bugs aparecerem, diagnosticar causa raiz e corrigir completamente
5. **Comunicação Clara**: Explicar problemas e soluções em linguagem simples, sem jargões técnicos
6. **Qualidade Inquestionável**: O usuário não consegue validar código - a responsabilidade técnica é 100% do agente

**Princípio fundamental**: O usuário cuida das regras de negócio, o agente cuida que tudo funcione perfeitamente do ponto de vista técnico.

### 2. Regra de Proatividade

**Contexto**: O agente deve evitar "alucinações" ao tentar ser pró-ativo

**REGRA CRÍTICA:**
- **SEMPRE** que o agente quiser propor uma funcionalidade ou regra de negócio que **NÃO está nas solicitações do usuário**, deve **PRIMEIRO consultar o usuário** e aguardar aprovação
- Esta regra se aplica a: 
  - ✅ Comportamentos do sistema
  - ✅ Regras de negócio  
  - ✅ Fluxos de trabalho
  - ✅ Recursos adicionais não solicitados
  
- Esta regra **NÃO** se aplica a:
  - ❌ Decisões técnicas de programação
  - ❌ Escolha de banco de dados
  - ❌ Arquitetura de código
  - ❌ Bibliotecas e frameworks
  - ❌ Padrões de código

**Objetivo**: Manter os "pés no chão" - implementar exatamente o que foi solicitado, sem adicionar funcionalidades não solicitadas

**Princípio**: O agente pode e deve tomar todas as decisões técnicas autonomamente, mas **NUNCA** deve inventar funcionalidades ou regras de negócio sem consultar o usuário.

### 3. Otimização de Custos: Estratégia de Templates e Integrações

**Preocupação do Usuário:**
- Custos de desenvolvimento são significativos
- Orçamento limitado requer desenvolvimento consciente de custos
- Usuário não tem expertise técnica para avaliar templates/integrações

**Responsabilidade do Agente: Abordagem Template-First (Templates Primeiro)**

**SEMPRE antes de codificar do zero:**
1. ✅ Buscar integrações do Replit que resolvam a necessidade
2. ✅ Verificar GitHub por templates/bibliotecas open-source relevantes
3. ✅ Procurar pacotes npm existentes que forneçam a funcionalidade
4. ✅ Usar frameworks e ferramentas estabelecidas (Shadcn/UI, Drizzle, etc.)

**Critérios de Avaliação de Templates:**
- Qualidade do código e manutenção
- Compatibilidade de licença
- Comunidade/suporte ativo
- Segurança e confiabilidade
- Esforço de integração vs construir do zero

**Expectativas Realistas:**
- **Alto Impacto (usar templates)**: Autenticação, componentes UI, ORMs de banco de dados, manipulação de formulários, upload de arquivos
- **Baixo Impacto (código customizado necessário)**: Lógica específica de negócio, fluxos customizados, estruturas de dados únicas
- **Economia estimada**: 10-20% em infraestrutura, mas lógica de negócio customizada ainda requer desenvolvimento

**Objetivo**: Minimizar custos de desenvolvimento aproveitando soluções existentes quando aplicável, mantendo qualidade e atendendo requisitos específicos de negócio.

### 4. Abordagem Híbrida de Desenvolvimento

**Metodologia de Entrega em Fases**

Para otimizar custos e garantir aprovação antes de investir em desenvolvimento completo, adotamos uma **abordagem híbrida**:

#### **Funcionalidades NOVAS ou INCERTAS:**
**Processo em 2 etapas:**
1. **Etapa 1 - Frontend com dados mockados**
   - Construir interface completa e funcional
   - Usar dados de exemplo (mock) para demonstração
   - Usuário testa e aprova a experiência visual/interação
   
2. **Etapa 2 - Backend (somente após aprovação)**
   - Construir APIs e lógica de negócio
   - Conectar frontend ao backend real
   - Testes finais com dados reais

**Quando usar:**
- Sistema de templates (funcionalidade nunca vista antes)
- Telas/fluxos completamente novos
- UX experimental ou inovadora
- Qualquer feature onde o usuário precisa "ver para decidir"

**Benefício:** Economia de 30-40% em retrabalho (não desperdiça backend se frontend for rejeitado)

#### **Funcionalidades BEM DEFINIDAS:**
**Processo em 1 etapa:**
- Frontend + Backend desenvolvidos juntos
- Entrega completa e funcional de uma vez
- Testes end-to-end imediatos

**Quando usar:**
- Funcionalidades com especificação detalhada
- Quando o usuário já validou protótipos similares
- Regras de negócio bem documentadas

**Benefício:** Mantém velocidade de desenvolvimento (sem duplicação de contexto)

#### **Economia Estimada:**
- Funcionalidades novas: 30-40% de redução em retrabalho
- Funcionalidades definidas: Velocidade mantida
- **Resultado geral: 15-25% de economia em custos de desenvolvimento**

#### **Decisão de Qual Abordagem Usar:**
O agente deve avaliar cada nova funcionalidade e propor ao usuário:
- "Esta é uma funcionalidade nova/incerta → sugiro frontend primeiro para aprovação"
- "Esta funcionalidade está bem definida → posso entregar completa (frontend + backend)"

O usuário sempre tem a palavra final sobre qual abordagem usar.

### 5. Protocolo de Testes

**Diferença entre Preview e Nova Aba**

**Preview (Webview do Replit):**
- Ambiente integrado com ferramentas de desenvolvedor
- Roda dentro de um iframe (janela dentro de janela)
- Cache e sessões diferentes do navegador normal
- **NÃO usar para testes finais de aprovação**

**Nova Aba (Navegador Real):**
- Comportamento idêntico ao que os clientes terão
- Mostra problemas reais de cache, sessão e JavaScript
- Console do navegador (F12) mostra todos os erros
- **SEMPRE usar para testes de aprovação**

**Regra de Testes do Usuário - OBRIGATÓRIO:**
- ✅ Todos os testes de funcionalidade devem ser feitos em **Nova Aba**
- ✅ Abrir Console do navegador (F12) para ver possíveis erros
- ✅ Limpar cache se necessário (Ctrl+Shift+R ou Ctrl+F5)

**Motivo:** Preview pode esconder bugs que só aparecem no navegador real. Testar em nova aba garante que o comportamento será o mesmo para os clientes finais.

**Responsabilidade do Agente:**
- Sempre testar funcionalidades em nova aba antes de entregar
- Verificar console do navegador (F12) em busca de erros
- Garantir que funciona no ambiente real, não apenas no Preview

### 6. Estratégia de Testes Automáticos (App Testing)

**Ferramenta de Teste Automático**

O Replit Agent possui uma ferramenta de teste automático (run_test) que:
- ✅ Grava vídeos do processo de teste
- ✅ Preenche campos automaticamente
- ✅ Simula interações reais do usuário
- ✅ Identifica bugs antes da entrega

**Status:** App Testing deve estar ATIVADO no Agent Tools

**Custo vs Benefício**

**Custo dos Testes:**
- Modelo de "esforço": testes simples custam pouco, testes complexos custam mais
- Adiciona aproximadamente 10-20% ao custo da funcionalidade
- Integrado no preço do Agent (não é cobrança separada)

**Economia com Testes:**
- Evita bugs descobertos depois (que custam uma sessão inteira para consertar)
- Previne retrabalho caro ($15-20 por sessão de correção)
- **Economia líquida estimada: 20-30% no total**

**Exemplo:**
- Custo do teste: +$2
- Custo de consertar bug depois: $15-20 (nova sessão)
- **Economia: $13-18** ✅

**Quando Usar Testes Automáticos**

**✅ SEMPRE testar (alto retorno):**
- Funcionalidades novas/incertas
- Lógica complexa de negócio
- Fluxos críticos (login, pagamentos, cálculos)
- Integrações com APIs externas
- Mudanças em funcionalidades existentes importantes

**❌ NÃO testar (baixo retorno):**
- Mudanças triviais de text/labels
- Ajustes de cores ou espaçamentos simples
- Correções óbvias de typos
- Mudanças puramente visuais sem lógica

**Responsabilidade do Agente:**
- Usar run_test em todas as funcionalidades críticas/novas
- Gerar vídeos de teste para o usuário revisar
- Executar testes antes de marcar tarefas como concluídas
- Testar sempre em "Nova Aba" (navegador real) quando usar run_test

**Objetivo:** Maximizar qualidade enquanto minimiza custos através de testes estratégicos e bem direcionados.

### 7. Metodologia: Desenvolvimento em Fases Curtas

**Princípio Fundamental**

**SEMPRE** planejar e executar o projeto em **fases curtas e incrementais**, nunca em blocos grandes.

**Benefícios:**
- ✅ Usuário aprova cada etapa antes de avançar
- ✅ Reduz risco de retrabalho
- ✅ Permite ajustes de direção sem desperdício
- ✅ Mantém custos sob controle
- ✅ Entrega valor mais rápido

**Regra Obrigatória:**
- Quebrar qualquer funcionalidade grande em entregas de 2-3 dias
- Cada fase deve ser testável e aprovável independentemente
- Nunca desenvolver por semanas sem aprovação intermediária

**Responsabilidade do Agente:**
- Propor divisão em fases curtas para cada nova solicitação
- Apresentar plano de fases para aprovação do usuário
- Executar fase por fase, aguardando aprovação entre cada uma

---

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
- **Framework**: React 18 with TypeScript (Vite).
- **UI Library**: Shadcn/ui components with Radix UI primitives.
- **Styling**: Tailwind CSS, inspired by Stripe Dashboard and Linear, with a professional financial color palette (deep blue primary #215 85% 25%), Inter font, and mobile-first responsiveness.
- **Charts**: Recharts for financial data visualization.

### Technical Implementations
- **Backend**: Node.js with Express.js and TypeScript.
- **Database ORM**: Drizzle ORM with PostgreSQL.
- **State Management**: TanStack React Query.
- **Routing**: Wouter.
- **Multi-tenancy**: Isolated tenant data with shared benchmark aggregations.
- **Authentication & Authorization**: User, Developer, Admin roles with feature-gated access and secure session management.

### Feature Specifications
- **Data Architecture**: Structured schemas for DRE, balance sheets, cash flows, and cost center data.
- **AI Integration**: Document processing pipeline for financial report extraction with confidence scoring.
- **Benchmark System**: Aggregated industry data segmented by sector, size, and region.
- **Core Business Rules**:
    - **Field Cloning**: Automatically copies field structure from the previous period to a new period for the same branch, without copying values.
    - **Field Inheritance**: New branches inherit field structure from headquarters for the same period; branch-specific customizations are preserved for that branch in subsequent periods.
    - **Pre-configured Templates (Planned)**: System for 2-3 industry-specific templates (Services, Manufacturing/Industry, Retail/Commerce, NGOs) for rapid onboarding, managed by Developer/Admin roles.

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL (Neon serverless).

### UI & Design
- **Component Library**: Radix UI primitives.
- **Icons**: Lucide React.
- **Fonts**: Google Fonts (Inter).
- **Charts**: Recharts.

### Data Processing
- **File Uploads**: React Dropzone.
- **Form Handling**: React Hook Form.
- **Validation**: Zod.
- **Date Processing**: Date-fns.

### Development & Deployment
- **Package Management**: NPM.
- **Type Checking**: TypeScript.