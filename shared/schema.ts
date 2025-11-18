import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, decimal, integer, AnyPgColumn, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums seguros para validação
export const USER_ROLES = ["user", "admin", "developer"] as const;
export const userRoleSchema = z.enum(USER_ROLES);
export type UserRole = z.infer<typeof userRoleSchema>;

// Tabela de empresas/tenants
export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cnpj: varchar("cnpj", { length: 14 }).unique(),
  industry: text("industry").notNull(), // Setor: "Services", "Manufacturing", "Retail", "NGO"
  size: text("size").notNull(), // Porte: "Small", "Medium", "Large"
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de usuários
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // "user", "admin", "developer"
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de sessões
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Tabela de tokens de reset de senha
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: varchar("token", { length: 64 }).notNull().unique(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Schemas de inserção e validação
export const insertTenantSchema = createInsertSchema(tenants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  industry: z.enum(["Services", "Manufacturing", "Retail", "NGO"]),
  size: z.enum(["Small", "Medium", "Large"]),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isActive: true,
}).extend({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  role: userRoleSchema, // Obrigatório e validado contra enum seguro
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
  used: true,
});

// Schemas de login
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

// Schemas de reset de senha
export const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token é obrigatório"),
  newPassword: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

// Tipos TypeScript
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenants.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

export type LoginCredentials = z.infer<typeof loginSchema>;
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordRequest = z.infer<typeof resetPasswordSchema>;

// ==== TABELAS FINANCEIRAS ====

// Enum para tipos de relatórios financeiros
export const FINANCIAL_REPORT_TYPES = ["DRE", "BALANCE_SHEET", "CASH_FLOW", "COST_CENTER"] as const;
export const financialReportTypeSchema = z.enum(FINANCIAL_REPORT_TYPES);
export type FinancialReportType = z.infer<typeof financialReportTypeSchema>;

// Enum para tipos de comparação de DRE
export const DRE_COMPARISON_TYPES = ["avg12m", "avg6m", "avg3m", "prev_month", "same_month_last_year"] as const;
export const dreComparisonTypeSchema = z.enum(DRE_COMPARISON_TYPES);
export type DREComparisonType = z.infer<typeof dreComparisonTypeSchema>;

// Enum para períodos financeiros
export const FINANCIAL_PERIODS = ["MONTHLY", "QUARTERLY", "ANNUAL"] as const;
export const financialPeriodSchema = z.enum(FINANCIAL_PERIODS);
export type FinancialPeriod = z.infer<typeof financialPeriodSchema>;

// Tabela de Períodos Financeiros
export const financialPeriods = pgTable("financial_periods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  year: integer("year").notNull(),
  period: text("period").notNull(), // "MONTHLY", "QUARTERLY", "ANNUAL"
  month: integer("month"), // 1-12 para mensal, null para anual
  quarter: integer("quarter"), // 1-4 para trimestral, null para outros
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Documentos Financeiros (uploads)
export const financialDocuments = pgTable("financial_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(), // "PDF", "XLSX", "CSV"
  fileSize: integer("file_size").notNull(), // em bytes
  fileUrl: text("file_url").notNull(), // URL do object storage
  reportType: text("report_type").notNull(), // DRE, BALANCE_SHEET, etc.
  status: text("status").notNull().default("PENDING"), // PENDING, PROCESSING, COMPLETED, ERROR
  aiExtractedData: text("ai_extracted_data"), // JSON dos dados extraídos por IA
  processingError: text("processing_error"), // Erro de processamento se houver
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela DRE (Demonstração do Resultado do Exercício)
export const dreAccounts = pgTable("dre_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  periodId: varchar("period_id").notNull().references(() => financialPeriods.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => financialDocuments.id, { onDelete: "set null" }),
  
  // Receitas (usando text para preservar precisão total)
  receitaBruta: text("receita_bruta").notNull().default("0"),
  impostosSobreVendas: text("impostos_sobre_vendas").notNull().default("0"),
  receitaLiquida: text("receita_liquida").notNull().default("0"),
  
  // Custos
  custoProdutosVendidos: text("custo_produtos_vendidos").notNull().default("0"),
  lucroBruto: text("lucro_bruto").notNull().default("0"),
  
  // Despesas Operacionais
  despesasVendas: text("despesas_vendas").notNull().default("0"),
  despesasAdministrativas: text("despesas_administrativas").notNull().default("0"),
  despesasFinanceiras: text("despesas_financeiras").notNull().default("0"),
  receitasFinanceiras: text("receitas_financeiras").notNull().default("0"),
  
  // Resultados
  resultadoOperacional: text("resultado_operacional").notNull().default("0"),
  impostoRenda: text("imposto_renda").notNull().default("0"),
  lucroLiquido: text("lucro_liquido").notNull().default("0"),
  
  // Campos de auditoria
  isManualEntry: boolean("is_manual_entry").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Balanço Patrimonial
export const balanceSheetAccounts = pgTable("balance_sheet_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  periodId: varchar("period_id").notNull().references(() => financialPeriods.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => financialDocuments.id, { onDelete: "set null" }),
  
  // ATIVO CIRCULANTE (usando text para preservar precisão total)
  caixaEquivalentes: text("caixa_equivalentes").notNull().default("0"),
  contasReceber: text("contas_receber").notNull().default("0"),
  estoques: text("estoques").notNull().default("0"),
  outrosAtivosCirculantes: text("outros_ativos_circulantes").notNull().default("0"),
  
  // ATIVO NÃO CIRCULANTE
  imobilizado: text("imobilizado").notNull().default("0"),
  intangivel: text("intangivel").notNull().default("0"),
  outrosAtivosNaoCirculantes: text("outros_ativos_nao_circulantes").notNull().default("0"),
  
  // PASSIVO CIRCULANTE
  contasPagar: text("contas_pagar").notNull().default("0"),
  emprestimosFinanciamentos: text("emprestimos_financiamentos").notNull().default("0"),
  obrigacoesTrabalhistas: text("obrigacoes_trabalhistas").notNull().default("0"),
  obrigacoesTributarias: text("obrigacoes_tributarias").notNull().default("0"),
  
  // PASSIVO NÃO CIRCULANTE
  emprestimosLongoPrazo: text("emprestimos_longo_prazo").notNull().default("0"),
  outrosPassivosNaoCirculantes: text("outros_passivos_nao_circulantes").notNull().default("0"),
  
  // PATRIMÔNIO LÍQUIDO
  capitalSocial: text("capital_social").notNull().default("0"),
  reservas: text("reservas").notNull().default("0"),
  lucrosAcumulados: text("lucros_acumulados").notNull().default("0"),
  
  // Campos de auditoria
  isManualEntry: boolean("is_manual_entry").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Fluxo de Caixa
export const cashFlowAccounts = pgTable("cash_flow_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  periodId: varchar("period_id").notNull().references(() => financialPeriods.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => financialDocuments.id, { onDelete: "set null" }),
  
  // ATIVIDADES OPERACIONAIS (usando text para preservar precisão total)
  recebimentoClientes: text("recebimento_clientes").notNull().default("0"),
  pagamentoFornecedores: text("pagamento_fornecedores").notNull().default("0"),
  pagamentoSalarios: text("pagamento_salarios").notNull().default("0"),
  pagamentoImpostos: text("pagamento_impostos").notNull().default("0"),
  outrasReceitasOperacionais: text("outras_receitas_operacionais").notNull().default("0"),
  outrasDespesasOperacionais: text("outras_despesas_operacionais").notNull().default("0"),
  
  // ATIVIDADES DE INVESTIMENTO
  aquisicaoAtivos: text("aquisicao_ativos").notNull().default("0"),
  vendaAtivos: text("venda_ativos").notNull().default("0"),
  investimentosFinanceiros: text("investimentos_financeiros").notNull().default("0"),
  
  // ATIVIDADES DE FINANCIAMENTO
  captacaoEmprestimos: text("captacao_emprestimos").notNull().default("0"),
  pagamentoEmprestimos: text("pagamento_emprestimos").notNull().default("0"),
  aporteCapital: text("aporte_capital").notNull().default("0"),
  distribuicaoLucros: text("distribuicao_lucros").notNull().default("0"),
  
  // SALDOS
  saldoInicialCaixa: text("saldo_inicial_caixa").notNull().default("0"),
  saldoFinalCaixa: text("saldo_final_caixa").notNull().default("0"),
  variacaoLiquida: text("variacao_liquida").notNull().default("0"),
  
  // Tipo de fluxo: DIRECT (direto), INDIRECT (indireto), PROJECTED (projetado)
  flowType: text("flow_type").notNull().default("DIRECT"),
  
  // Campos de auditoria
  isManualEntry: boolean("is_manual_entry").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Centro de Custos
export const costCenters = pgTable("cost_centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Nome do centro de custo
  code: text("code").notNull(), // Código identificador
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Custos por Centro de Custo
export const costCenterExpenses = pgTable("cost_center_expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  costCenterId: varchar("cost_center_id").notNull().references(() => costCenters.id, { onDelete: "cascade" }),
  periodId: varchar("period_id").notNull().references(() => financialPeriods.id, { onDelete: "cascade" }),
  documentId: varchar("document_id").references(() => financialDocuments.id, { onDelete: "set null" }),
  
  // Categorias de Custos (usando text para preservar precisão total)
  custosDirectos: text("custos_diretos").notNull().default("0"),
  custosIndiretos: text("custos_indiretos").notNull().default("0"),
  despesasAdministrativas: text("despesas_administrativas").notNull().default("0"),
  despesasComerciais: text("despesas_comerciais").notNull().default("0"),
  despesasFinanceiras: text("despesas_financeiras").notNull().default("0"),
  
  // Detalhamento
  salarios: text("salarios").notNull().default("0"),
  beneficios: text("beneficios").notNull().default("0"),
  aluguel: text("aluguel").notNull().default("0"),
  utilidades: text("utilidades").notNull().default("0"),
  marketing: text("marketing").notNull().default("0"),
  tecnologia: text("tecnologia").notNull().default("0"),
  outros: text("outros").notNull().default("0"),
  
  // Campos de auditoria
  isManualEntry: boolean("is_manual_entry").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ==== TABELAS DE MAPEAMENTO DE SEMANTIC KEYS ====

// Enum para tipos de agregação
export const AGGREGATION_TYPES = ["SUM", "SUBTRACT", "FORMULA"] as const;
export const aggregationTypeSchema = z.enum(AGGREGATION_TYPES);
export type AggregationType = z.infer<typeof aggregationTypeSchema>;

// Tabela de Mapeamento de Campos do Balanço Patrimonial
// Mapeia linhas do Balanço para semantic keys genéricos
export const balanceSheetFieldMapping = pgTable("balance_sheet_field_mapping", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id, { onDelete: "cascade" }), // null = default para todos
  balanceLineCode: text("balance_line_code").notNull(), // Ex: "1.1.1.1" = Caixa
  balanceLineLabel: text("balance_line_label").notNull(), // Ex: "Caixa e Equivalentes"
  semanticKeys: text("semantic_keys").array().notNull(), // Ex: ["caixa_1", "caixa_2", "banco_conta_1"]
  aggregationType: text("aggregation_type").notNull().default("SUM"), // SUM, SUBTRACT, FORMULA
  formula: text("formula"), // Para cálculos complexos (opcional)
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Mapeamento de Campos do DRE
// Mapeia linhas do DRE para semantic keys genéricos
export const dreFieldMapping = pgTable("dre_field_mapping", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id, { onDelete: "cascade" }), // null = default para todos
  dreLineCode: text("dre_line_code").notNull(), // Ex: "1.1" = Receita Bruta
  dreLineLabel: text("dre_line_label").notNull(), // Ex: "Receita Bruta de Vendas"
  semanticKeys: text("semantic_keys").array().notNull(), // Ex: ["receita_produto_1", "receita_produto_2"]
  aggregationType: text("aggregation_type").notNull().default("SUM"), // SUM, SUBTRACT, FORMULA
  formula: text("formula"), // Para cálculos complexos (opcional)
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Mapeamento de Campos do Fluxo de Caixa
// Mapeia linhas do Fluxo de Caixa para semantic keys genéricos
export const cashFlowFieldMapping = pgTable("cash_flow_field_mapping", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id, { onDelete: "cascade" }), // null = default para todos
  cashFlowLineCode: text("cash_flow_line_code").notNull(), // Ex: "1.1" = Recebimentos de Clientes
  cashFlowLineLabel: text("cash_flow_line_label").notNull(), // Ex: "Recebimentos de Clientes"
  semanticKeys: text("semantic_keys").array().notNull(), // Ex: ["recebimento_cliente_1", "recebimento_cliente_2"]
  aggregationType: text("aggregation_type").notNull().default("SUM"), // SUM, SUBTRACT, FORMULA
  formula: text("formula"), // Para cálculos complexos (opcional)
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ==== SCHEMAS DE VALIDAÇÃO ====

// Schema para período financeiro
export const insertFinancialPeriodSchema = createInsertSchema(financialPeriods).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  period: financialPeriodSchema,
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1).max(12).optional(),
  quarter: z.number().int().min(1).max(4).optional(),
});

// Schema para documentos financeiros
export const insertFinancialDocumentSchema = createInsertSchema(financialDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  aiExtractedData: true,
  processingError: true,
}).extend({
  reportType: financialReportTypeSchema,
});

// Schema para DRE
export const insertDreAccountSchema = createInsertSchema(dreAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema para Balanço Patrimonial
export const insertBalanceSheetAccountSchema = createInsertSchema(balanceSheetAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema para Fluxo de Caixa
export const insertCashFlowAccountSchema = createInsertSchema(cashFlowAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  flowType: z.enum(["DIRECT", "INDIRECT", "PROJECTED"]),
});

// Schema para Centro de Custos
export const insertCostCenterSchema = createInsertSchema(costCenters).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema para Despesas por Centro de Custo
export const insertCostCenterExpenseSchema = createInsertSchema(costCenterExpenses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema para Mapeamento de Campos do Balanço
export const insertBalanceSheetFieldMappingSchema = createInsertSchema(balanceSheetFieldMapping).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  aggregationType: aggregationTypeSchema,
  semanticKeys: z.array(z.string()).min(1, "Pelo menos um semantic key é obrigatório"),
});

// Schema para Mapeamento de Campos do DRE
export const insertDreFieldMappingSchema = createInsertSchema(dreFieldMapping).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  aggregationType: aggregationTypeSchema,
  semanticKeys: z.array(z.string()).min(1, "Pelo menos um semantic key é obrigatório"),
});

// Schema para Mapeamento de Campos do Fluxo de Caixa
export const insertCashFlowFieldMappingSchema = createInsertSchema(cashFlowFieldMapping).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  aggregationType: aggregationTypeSchema,
  semanticKeys: z.array(z.string()).min(1, "Pelo menos um semantic key é obrigatório"),
});

// ==== NOVO SISTEMA DE ENTRADA MANUAL: ABAS DINÂMICAS ====

// Enums para moedas
export const CURRENCIES = ["BRL", "USD", "EUR", "GBP", "JPY", "CNY"] as const;
export const currencySchema = z.enum(CURRENCIES);
export type Currency = z.infer<typeof currencySchema>;

// Enums para nomes das 10 abas
export const TAB_NAMES = [
  "CAIXA_BANCOS",
  "CONTAS_RECEBER",
  "CONTAS_PAGAR",
  "RECEBIMENTOS",
  "PAGAMENTOS",
  "ESTOQUES",
  "IMOBILIZADO",
  "DESPESAS",
  "RECEITAS",
  "CUSTOS_VARIAVEIS"
] as const;
export const tabNameSchema = z.enum(TAB_NAMES);
export type TabName = z.infer<typeof tabNameSchema>;

// Enums para tipos de campos
export const FIELD_TYPES = [
  "MONEY",           // Campo monetário simples
  "COMPOSITE",       // Campo composto (ex: banco + conta + saldo)
  "PERCENTAGE",      // Percentual decimal
  "CALCULATED",      // Campo calculado automaticamente (soma)
  "TEXT",            // Campo de texto livre
  "TABLE"            // Tabela (ex: 15 maiores despesas)
] as const;
export const fieldTypeSchema = z.enum(FIELD_TYPES);
export type FieldType = z.infer<typeof fieldTypeSchema>;

// Enums para status do formulário
export const FORM_STATUS = ["DRAFT", "SUBMITTED", "APPROVED", "REJECTED"] as const;
export const formStatusSchema = z.enum(FORM_STATUS);
export type FormStatus = z.infer<typeof formStatusSchema>;

// Tabela de Filiais (Branches)
export const branches = pgTable("branches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Nome definido pelo usuário: "Matriz", "Filial Centro", etc.
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Períodos Financeiros (simplificada para mês/ano livre)
export const manualEntryPeriods = pgTable("manual_entry_periods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: varchar("branch_id").notNull().references(() => branches.id, { onDelete: "cascade" }),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(), // Ex: 2024, 2025
  currency: text("currency").notNull().default("BRL"), // Moeda selecionada
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Formulários de Entrada Manual
export const manualForms = pgTable("manual_forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  periodId: varchar("period_id").notNull().references(() => manualEntryPeriods.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("DRAFT"), // DRAFT, SUBMITTED, APPROVED, REJECTED
  submittedAt: timestamp("submitted_at"),
  submittedBy: varchar("submitted_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Campos (dinâmicos e hierárquicos)
// Nota: Self-reference usando AnyPgColumn para manter type safety
export const manualFields = pgTable("manual_fields", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: varchar("form_id").notNull().references(() => manualForms.id, { onDelete: "cascade" }),
  tabName: text("tab_name").notNull(), // CAIXA_BANCOS, CONTAS_RECEBER, etc.
  fieldKey: text("field_key").notNull(), // Identificador único do campo (ex: "field_0", "field_1_1")
  semanticKey: text("semantic_key").notNull(), // Identificador estável que nunca muda (ex: "caixa_geral", "banco_itau")
  label: text("label").notNull(), // Nome/label exibido (renomeável pelo usuário)
  fieldType: text("field_type").notNull(), // MONEY, COMPOSITE, PERCENTAGE, CALCULATED, TEXT, TABLE
  parentFieldId: varchar("parent_field_id").references((): AnyPgColumn => manualFields.id, { onDelete: "cascade" }), // Para hierarquia (subcampos)
  displayOrder: integer("display_order").notNull().default(0), // Ordem de exibição
  isUserCreated: boolean("is_user_created").notNull().default(false), // Campo criado pelo usuário?
  isActive: boolean("is_active").notNull().default(true),
  isDeductive: boolean("is_deductive").notNull().default(false), // Campo dedutivo (valor sempre negativo)
  metadata: text("metadata"), // JSON com configurações adicionais do campo
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => ({
  uniqueSemanticKey: unique().on(table.formId, table.semanticKey),
}));

// Tabela de Valores dos Campos
export const manualFieldValues = pgTable("manual_field_values", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fieldId: varchar("field_id").notNull().references(() => manualFields.id, { onDelete: "cascade" }),
  value: text("value").notNull(), // String para preservar precisão de números grandes
  valueType: text("value_type").notNull().default("MONEY"), // MONEY, PERCENTAGE, TEXT
  componentKey: text("component_key"), // Para campos compostos: "bank_name", "account_number", "balance"
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Arquivos Anexados aos Campos
export const manualFieldFiles = pgTable("manual_field_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fieldId: varchar("field_id").notNull().references(() => manualFields.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(), // URL do object storage
  fileSize: integer("file_size").notNull(), // Bytes
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Tabela para Linhas de Tabelas (ex: 15 maiores despesas)
export const manualTableRows = pgTable("manual_table_rows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fieldId: varchar("field_id").notNull().references(() => manualFields.id, { onDelete: "cascade" }),
  rowIndex: integer("row_index").notNull(), // Ordem da linha
  columns: text("columns").notNull(), // JSON com colunas: {name: "Despesa X", value: "10000.50"}
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ==== SCHEMAS DE VALIDAÇÃO PARA NOVO SISTEMA ====

// Schema para Filiais
export const insertBranchSchema = createInsertSchema(branches).omit({
  id: true,
  tenantId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  name: z.string().min(1, "Nome da filial é obrigatório"),
});

// Schema para Períodos de Entrada Manual
export const insertManualEntryPeriodSchema = createInsertSchema(manualEntryPeriods).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
  currency: currencySchema,
});

// Schema para Formulários
export const insertManualFormSchema = createInsertSchema(manualForms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
}).extend({
  status: formStatusSchema,
});

// Schema para Campos
export const insertManualFieldSchema = createInsertSchema(manualFields).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  tabName: tabNameSchema,
  fieldType: fieldTypeSchema,
  label: z.string().min(1, "Label do campo é obrigatório"),
});

// Schema para Valores de Campos
export const insertManualFieldValueSchema = createInsertSchema(manualFieldValues).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  value: z.string(), // String para preservar precisão
});

// Schema para Arquivos
export const insertManualFieldFileSchema = createInsertSchema(manualFieldFiles).omit({
  id: true,
  createdAt: true,
});

// Schema para Linhas de Tabela
export const insertManualTableRowSchema = createInsertSchema(manualTableRows).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ==== TIPOS TYPESCRIPT PARA NOVO SISTEMA ====

// Tipos para Filiais
export type InsertBranch = z.infer<typeof insertBranchSchema>;
export type Branch = typeof branches.$inferSelect;

// Tipos para Períodos
export type InsertManualEntryPeriod = z.infer<typeof insertManualEntryPeriodSchema>;
export type ManualEntryPeriod = typeof manualEntryPeriods.$inferSelect;

// Tipos para Formulários
export type InsertManualForm = z.infer<typeof insertManualFormSchema>;
export type ManualForm = typeof manualForms.$inferSelect;

// Tipos para Campos
export type InsertManualField = z.infer<typeof insertManualFieldSchema>;
export type ManualField = typeof manualFields.$inferSelect;

// Tipos para Valores
export type InsertManualFieldValue = z.infer<typeof insertManualFieldValueSchema>;
export type ManualFieldValue = typeof manualFieldValues.$inferSelect;

// Tipos para Arquivos
export type InsertManualFieldFile = z.infer<typeof insertManualFieldFileSchema>;
export type ManualFieldFile = typeof manualFieldFiles.$inferSelect;

// Tipos para Linhas de Tabela
export type InsertManualTableRow = z.infer<typeof insertManualTableRowSchema>;
export type ManualTableRow = typeof manualTableRows.$inferSelect;

// ==== TEMPLATES SYSTEM ====

// Tabela de Templates
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sector: text("sector").notNull(), // "SERVICES", "INDUSTRY", "COMMERCE", "NGO"
  description: text("description"),
  fieldsCount: integer("fields_count").notNull().default(0),
  tenantId: varchar("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tabela de Template Fields (campos dentro de um template)
export const templateFields = pgTable("template_fields", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => templates.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  semanticKey: text("semantic_key").notNull(), // Identificador estável que nunca muda (ex: "caixa_geral", "banco_itau")
  fieldType: text("field_type").notNull(), // "SIMPLE", "COMPOSITE", "HIERARCHICAL"
  tab: text("tab"), // Tab name (CAIXA_BANCOS, CONTAS_PAGAR, etc)
  parentFieldId: varchar("parent_field_id").references((): AnyPgColumn => templateFields.id, { onDelete: "cascade" }),
  displayOrder: integer("display_order").notNull().default(0),
  isDeductive: boolean("is_deductive").notNull().default(false), // Campo dedutivo (valor sempre negativo)
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  uniqueSemanticKey: unique().on(table.templateId, table.semanticKey),
}));

// Schemas de inserção
export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  fieldsCount: true,
}).extend({
  sector: z.enum(["SERVICES", "INDUSTRY", "COMMERCE", "NGO"]),
});

export const insertTemplateFieldSchema = createInsertSchema(templateFields).omit({
  id: true,
  createdAt: true,
});

// Tipos TypeScript
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;

export type InsertTemplateField = z.infer<typeof insertTemplateFieldSchema>;
export type TemplateField = typeof templateFields.$inferSelect;

// ==== TIPOS TYPESCRIPT (SISTEMA ANTIGO - MANTER POR COMPATIBILIDADE) ====

// Tipos para períodos
export type InsertFinancialPeriod = z.infer<typeof insertFinancialPeriodSchema>;
export type FinancialPeriodType = typeof financialPeriods.$inferSelect;

// Tipos para documentos
export type InsertFinancialDocument = z.infer<typeof insertFinancialDocumentSchema>;
export type FinancialDocument = typeof financialDocuments.$inferSelect;

// Tipos para DRE
export type InsertDreAccount = z.infer<typeof insertDreAccountSchema>;
export type DreAccount = typeof dreAccounts.$inferSelect;

// Tipos para Balanço
export type InsertBalanceSheetAccount = z.infer<typeof insertBalanceSheetAccountSchema>;
export type BalanceSheetAccount = typeof balanceSheetAccounts.$inferSelect;

// Tipos para Fluxo de Caixa
export type InsertCashFlowAccount = z.infer<typeof insertCashFlowAccountSchema>;
export type CashFlowAccount = typeof cashFlowAccounts.$inferSelect;

// Tipos para Centro de Custos
export type InsertCostCenter = z.infer<typeof insertCostCenterSchema>;
export type CostCenter = typeof costCenters.$inferSelect;

// Tipos para Despesas por Centro de Custo
export type InsertCostCenterExpense = z.infer<typeof insertCostCenterExpenseSchema>;
export type CostCenterExpense = typeof costCenterExpenses.$inferSelect;

// Tipos para Mapeamento de Campos do Balanço
export type InsertBalanceSheetFieldMapping = z.infer<typeof insertBalanceSheetFieldMappingSchema>;
export type BalanceSheetFieldMapping = typeof balanceSheetFieldMapping.$inferSelect;

// Tipos para Mapeamento de Campos do DRE
export type InsertDreFieldMapping = z.infer<typeof insertDreFieldMappingSchema>;
export type DreFieldMapping = typeof dreFieldMapping.$inferSelect;
