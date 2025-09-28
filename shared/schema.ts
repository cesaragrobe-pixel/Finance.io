import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, decimal, integer } from "drizzle-orm/pg-core";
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

// Schemas de login
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

// Tipos TypeScript
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenants.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export type LoginCredentials = z.infer<typeof loginSchema>;

// ==== TABELAS FINANCEIRAS ====

// Enum para tipos de relatórios financeiros
export const FINANCIAL_REPORT_TYPES = ["DRE", "BALANCE_SHEET", "CASH_FLOW", "COST_CENTER"] as const;
export const financialReportTypeSchema = z.enum(FINANCIAL_REPORT_TYPES);
export type FinancialReportType = z.infer<typeof financialReportTypeSchema>;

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
  
  // Receitas
  receitaBruta: decimal("receita_bruta", { precision: 15, scale: 2 }).notNull().default("0"),
  impostosSobreVendas: decimal("impostos_sobre_vendas", { precision: 15, scale: 2 }).notNull().default("0"),
  receitaLiquida: decimal("receita_liquida", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Custos
  custoProdutosVendidos: decimal("custo_produtos_vendidos", { precision: 15, scale: 2 }).notNull().default("0"),
  lucroBruto: decimal("lucro_bruto", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Despesas Operacionais
  despesasVendas: decimal("despesas_vendas", { precision: 15, scale: 2 }).notNull().default("0"),
  despesasAdministrativas: decimal("despesas_administrativas", { precision: 15, scale: 2 }).notNull().default("0"),
  despesasFinanceiras: decimal("despesas_financeiras", { precision: 15, scale: 2 }).notNull().default("0"),
  receitasFinanceiras: decimal("receitas_financeiras", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Resultados
  resultadoOperacional: decimal("resultado_operacional", { precision: 15, scale: 2 }).notNull().default("0"),
  impostoRenda: decimal("imposto_renda", { precision: 15, scale: 2 }).notNull().default("0"),
  lucroLiquido: decimal("lucro_liquido", { precision: 15, scale: 2 }).notNull().default("0"),
  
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
  
  // ATIVO CIRCULANTE
  caixaEquivalentes: decimal("caixa_equivalentes", { precision: 15, scale: 2 }).notNull().default("0"),
  contasReceber: decimal("contas_receber", { precision: 15, scale: 2 }).notNull().default("0"),
  estoques: decimal("estoques", { precision: 15, scale: 2 }).notNull().default("0"),
  outrosAtivosCirculantes: decimal("outros_ativos_circulantes", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // ATIVO NÃO CIRCULANTE
  imobilizado: decimal("imobilizado", { precision: 15, scale: 2 }).notNull().default("0"),
  intangivel: decimal("intangivel", { precision: 15, scale: 2 }).notNull().default("0"),
  outrosAtivosNaoCirculantes: decimal("outros_ativos_nao_circulantes", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // PASSIVO CIRCULANTE
  contasPagar: decimal("contas_pagar", { precision: 15, scale: 2 }).notNull().default("0"),
  emprestimosFinanciamentos: decimal("emprestimos_financiamentos", { precision: 15, scale: 2 }).notNull().default("0"),
  obrigacoesTrabalhistas: decimal("obrigacoes_trabalhistas", { precision: 15, scale: 2 }).notNull().default("0"),
  obrigacoesTributarias: decimal("obrigacoes_tributarias", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // PASSIVO NÃO CIRCULANTE
  emprestimosLongoPrazo: decimal("emprestimos_longo_prazo", { precision: 15, scale: 2 }).notNull().default("0"),
  outrosPassivosNaoCirculantes: decimal("outros_passivos_nao_circulantes", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // PATRIMÔNIO LÍQUIDO
  capitalSocial: decimal("capital_social", { precision: 15, scale: 2 }).notNull().default("0"),
  reservas: decimal("reservas", { precision: 15, scale: 2 }).notNull().default("0"),
  lucrosAcumulados: decimal("lucros_acumulados", { precision: 15, scale: 2 }).notNull().default("0"),
  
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
  
  // ATIVIDADES OPERACIONAIS
  recebimentoClientes: decimal("recebimento_clientes", { precision: 15, scale: 2 }).notNull().default("0"),
  pagamentoFornecedores: decimal("pagamento_fornecedores", { precision: 15, scale: 2 }).notNull().default("0"),
  pagamentoSalarios: decimal("pagamento_salarios", { precision: 15, scale: 2 }).notNull().default("0"),
  pagamentoImpostos: decimal("pagamento_impostos", { precision: 15, scale: 2 }).notNull().default("0"),
  outrasReceitasOperacionais: decimal("outras_receitas_operacionais", { precision: 15, scale: 2 }).notNull().default("0"),
  outrasDespesasOperacionais: decimal("outras_despesas_operacionais", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // ATIVIDADES DE INVESTIMENTO
  aquisicaoAtivos: decimal("aquisicao_ativos", { precision: 15, scale: 2 }).notNull().default("0"),
  vendaAtivos: decimal("venda_ativos", { precision: 15, scale: 2 }).notNull().default("0"),
  investimentosFinanceiros: decimal("investimentos_financeiros", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // ATIVIDADES DE FINANCIAMENTO
  captacaoEmprestimos: decimal("captacao_emprestimos", { precision: 15, scale: 2 }).notNull().default("0"),
  pagamentoEmprestimos: decimal("pagamento_emprestimos", { precision: 15, scale: 2 }).notNull().default("0"),
  aporteCapital: decimal("aporte_capital", { precision: 15, scale: 2 }).notNull().default("0"),
  distribuicaoLucros: decimal("distribuicao_lucros", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // SALDOS
  saldoInicialCaixa: decimal("saldo_inicial_caixa", { precision: 15, scale: 2 }).notNull().default("0"),
  saldoFinalCaixa: decimal("saldo_final_caixa", { precision: 15, scale: 2 }).notNull().default("0"),
  variacaoLiquida: decimal("variacao_liquida", { precision: 15, scale: 2 }).notNull().default("0"),
  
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
  
  // Categorias de Custos
  custosDirectos: decimal("custos_diretos", { precision: 15, scale: 2 }).notNull().default("0"),
  custosIndiretos: decimal("custos_indiretos", { precision: 15, scale: 2 }).notNull().default("0"),
  despesasAdministrativas: decimal("despesas_administrativas", { precision: 15, scale: 2 }).notNull().default("0"),
  despesasComerciais: decimal("despesas_comerciais", { precision: 15, scale: 2 }).notNull().default("0"),
  despesasFinanceiras: decimal("despesas_financeiras", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Detalhamento
  salarios: decimal("salarios", { precision: 15, scale: 2 }).notNull().default("0"),
  beneficios: decimal("beneficios", { precision: 15, scale: 2 }).notNull().default("0"),
  aluguel: decimal("aluguel", { precision: 15, scale: 2 }).notNull().default("0"),
  utilidades: decimal("utilidades", { precision: 15, scale: 2 }).notNull().default("0"),
  marketing: decimal("marketing", { precision: 15, scale: 2 }).notNull().default("0"),
  tecnologia: decimal("tecnologia", { precision: 15, scale: 2 }).notNull().default("0"),
  outros: decimal("outros", { precision: 15, scale: 2 }).notNull().default("0"),
  
  // Campos de auditoria
  isManualEntry: boolean("is_manual_entry").notNull().default(false),
  notes: text("notes"),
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

// ==== TIPOS TYPESCRIPT ====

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
