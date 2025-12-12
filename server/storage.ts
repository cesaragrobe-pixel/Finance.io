import { db } from "./db";
import { 
  users, 
  tenants, 
  sessions,
  passwordResetTokens,
  financialPeriods,
  financialDocuments,
  dreAccounts,
  balanceSheetAccounts,
  cashFlowAccounts,
  costCenters,
  costCenterExpenses,
  branches,
  manualEntryPeriods,
  manualForms,
  manualFields,
  manualFieldValues,
  manualFieldFiles,
  manualTableRows,
  templates,
  templateFields,
  balanceSheetFieldMapping,
  dreFieldMapping,
  cashFlowFieldMapping,
  USER_ROLES,
  userRoleSchema,
  dreComparisonTypeSchema,
  type User, 
  type InsertUser,
  type Tenant,
  type InsertTenant,
  type Session,
  type InsertSession,
  type PasswordResetToken,
  type InsertPasswordResetToken,
  type UserRole,
  type DREComparisonType,
  type FinancialPeriodType,
  type InsertFinancialPeriod,
  type FinancialDocument,
  type InsertFinancialDocument,
  type DreAccount,
  type InsertDreAccount,
  type BalanceSheetAccount,
  type InsertBalanceSheetAccount,
  type CashFlowAccount,
  type InsertCashFlowAccount,
  type CostCenter,
  type InsertCostCenter,
  type CostCenterExpense,
  type InsertCostCenterExpense,
  type Branch,
  type InsertBranch,
  type ManualEntryPeriod,
  type InsertManualEntryPeriod,
  type ManualForm,
  type InsertManualForm,
  type ManualField,
  type InsertManualField,
  type ManualFieldValue,
  type InsertManualFieldValue,
  type ManualFieldFile,
  type InsertManualFieldFile,
  type ManualTableRow,
  type InsertManualTableRow,
  type Template,
  type InsertTemplate,
  type TemplateField,
  type InsertTemplateField
} from "@shared/schema";
import { eq, and, lt, desc, sql, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";
import { DRE_SEMANTIC_KEYS, BALANCE_SHEET_SEMANTIC_KEYS } from "./report-semantic-mappings";

// Interface de storage expandida para multi-tenancy
export interface IStorage {
  // Usuários
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Tenants
  getTenant(id: string): Promise<Tenant | undefined>;
  getTenantByUser(userId: string): Promise<Tenant | undefined>;
  createTenant(tenant: InsertTenant): Promise<Tenant>;
  
  // Sessões
  createSession(session: InsertSession): Promise<Session>;
  getSession(sessionId: string): Promise<Session | undefined>;
  deleteSession(sessionId: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
  cleanExpiredSessions(): Promise<number>;
  
  // Autenticação
  validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
  updateUserPassword(userId: string, newPasswordHash: string): Promise<void>;
  
  // Password Reset
  createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<void>;
  getPasswordResetToken(token: string): Promise<{userId: string, expiresAt: Date, used: boolean} | undefined>;
  markPasswordResetTokenAsUsed(token: string): Promise<void>;
  deletePasswordResetToken(token: string): Promise<void>;
  
  // Multi-tenant - Registro atômico
  createTenantWithUser(tenantData: InsertTenant, userData: Omit<InsertUser, 'tenantId'>): Promise<{tenant: Tenant, user: User}>;
  
  // Multi-tenant - Operações com isolamento
  getUsersInTenant(tenantId: string): Promise<User[]>;
  
  // === DADOS FINANCEIROS ===
  
  // Períodos Financeiros
  createFinancialPeriod(period: InsertFinancialPeriod): Promise<FinancialPeriodType>;
  getFinancialPeriod(id: string, tenantId: string): Promise<FinancialPeriodType | undefined>;
  getFinancialPeriodsForTenant(tenantId: string): Promise<FinancialPeriodType[]>;
  updateFinancialPeriod(id: string, tenantId: string, updates: Partial<FinancialPeriodType>): Promise<FinancialPeriodType | undefined>;
  deleteFinancialPeriod(id: string, tenantId: string): Promise<void>;
  
  // Documentos Financeiros
  createFinancialDocument(document: InsertFinancialDocument): Promise<FinancialDocument>;
  getFinancialDocument(id: string, tenantId: string): Promise<FinancialDocument | undefined>;
  getFinancialDocumentsForTenant(tenantId: string): Promise<FinancialDocument[]>;
  updateFinancialDocument(id: string, tenantId: string, updates: Partial<FinancialDocument>): Promise<FinancialDocument | undefined>;
  deleteFinancialDocument(id: string, tenantId: string): Promise<void>;
  
  // DRE (Demonstração do Resultado do Exercício)
  createDreAccount(dre: InsertDreAccount): Promise<DreAccount>;
  getDreAccount(id: string, tenantId: string): Promise<DreAccount | undefined>;
  getDreAccountsForTenant(tenantId: string): Promise<DreAccount[]>;
  getDreAccountsForPeriod(periodId: string, tenantId: string): Promise<DreAccount[]>;
  updateDreAccount(id: string, tenantId: string, updates: Partial<DreAccount>): Promise<DreAccount | undefined>;
  deleteDreAccount(id: string, tenantId: string): Promise<void>;
  
  // Balanço Patrimonial
  createBalanceSheetAccount(balance: InsertBalanceSheetAccount): Promise<BalanceSheetAccount>;
  getBalanceSheetAccount(id: string, tenantId: string): Promise<BalanceSheetAccount | undefined>;
  getBalanceSheetAccountsForTenant(tenantId: string): Promise<BalanceSheetAccount[]>;
  getBalanceSheetAccountsForPeriod(periodId: string, tenantId: string): Promise<BalanceSheetAccount[]>;
  updateBalanceSheetAccount(id: string, tenantId: string, updates: Partial<BalanceSheetAccount>): Promise<BalanceSheetAccount | undefined>;
  deleteBalanceSheetAccount(id: string, tenantId: string): Promise<void>;
  
  // Fluxo de Caixa
  createCashFlowAccount(cashFlow: InsertCashFlowAccount): Promise<CashFlowAccount>;
  getCashFlowAccount(id: string, tenantId: string): Promise<CashFlowAccount | undefined>;
  getCashFlowAccountsForTenant(tenantId: string): Promise<CashFlowAccount[]>;
  getCashFlowAccountsForPeriod(periodId: string, tenantId: string): Promise<CashFlowAccount[]>;
  updateCashFlowAccount(id: string, tenantId: string, updates: Partial<CashFlowAccount>): Promise<CashFlowAccount | undefined>;
  deleteCashFlowAccount(id: string, tenantId: string): Promise<void>;
  
  // Centro de Custos
  createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter>;
  getCostCenter(id: string, tenantId: string): Promise<CostCenter | undefined>;
  getCostCentersForTenant(tenantId: string): Promise<CostCenter[]>;
  updateCostCenter(id: string, tenantId: string, updates: Partial<CostCenter>): Promise<CostCenter | undefined>;
  deleteCostCenter(id: string, tenantId: string): Promise<void>;
  
  // Despesas por Centro de Custo
  createCostCenterExpense(expense: InsertCostCenterExpense): Promise<CostCenterExpense>;
  getCostCenterExpense(id: string, tenantId: string): Promise<CostCenterExpense | undefined>;
  getCostCenterExpensesForTenant(tenantId: string): Promise<CostCenterExpense[]>;
  getCostCenterExpensesForPeriod(periodId: string, tenantId: string): Promise<CostCenterExpense[]>;
  getCostCenterExpensesForCostCenter(costCenterId: string, tenantId: string): Promise<CostCenterExpense[]>;
  updateCostCenterExpense(id: string, tenantId: string, updates: Partial<CostCenterExpense>): Promise<CostCenterExpense | undefined>;
  deleteCostCenterExpense(id: string, tenantId: string): Promise<void>;
  
  // === SISTEMA DE ENTRADA MANUAL (NOVO) ===
  
  // Filiais (Branches)
  createBranch(branch: InsertBranch): Promise<Branch>;
  getBranchesByTenant(tenantId: string): Promise<Branch[]>;
  getBranch(id: string, tenantId: string): Promise<Branch | undefined>;
  updateBranch(id: string, tenantId: string, updates: Partial<Branch>): Promise<Branch | undefined>;
  
  // Períodos de Entrada Manual
  createManualPeriod(period: InsertManualEntryPeriod): Promise<ManualEntryPeriod>;
  getManualPeriodsByBranch(branchId: string, tenantId: string): Promise<ManualEntryPeriod[]>;
  getManualPeriod(id: string, tenantId: string): Promise<ManualEntryPeriod | undefined>;
  
  // Formulários
  createManualForm(form: InsertManualForm): Promise<ManualForm>;
  getManualFormByPeriod(periodId: string, tenantId: string): Promise<ManualForm | undefined>;
  updateManualFormStatus(formId: string, tenantId: string, status: string, userId?: string): Promise<ManualForm | undefined>;
  
  // Campos
  createManualField(field: InsertManualField): Promise<ManualField>;
  getManualFieldById(fieldId: string, tenantId: string): Promise<ManualField | undefined>;
  getManualFieldsByForm(formId: string, tenantId: string): Promise<ManualField[]>;
  getManualFieldsByTab(formId: string, tabName: string, tenantId: string): Promise<ManualField[]>;
  updateManualFieldLabel(fieldId: string, tenantId: string, newLabel: string): Promise<ManualField | undefined>;
  deleteManualField(fieldId: string, tenantId: string): Promise<void>;
  
  // Valores de Campos
  saveManualFieldValue(value: InsertManualFieldValue): Promise<ManualFieldValue>;
  getManualFieldValues(fieldId: string, tenantId: string, periodId?: string): Promise<ManualFieldValue[]>;
  deleteManualFieldValues(fieldId: string, tenantId: string): Promise<void>;
  
  // Arquivos
  attachManualFile(file: InsertManualFieldFile): Promise<ManualFieldFile>;
  getManualFieldFiles(fieldId: string, tenantId: string): Promise<ManualFieldFile[]>;
  deleteManualFile(fileId: string, tenantId: string): Promise<void>;
  
  // Linhas de Tabelas
  saveManualTableRow(row: InsertManualTableRow): Promise<ManualTableRow>;
  getManualTableRows(fieldId: string, tenantId: string): Promise<ManualTableRow[]>;
  deleteManualTableRow(rowId: string, tenantId: string): Promise<void>;
  
  // === TEMPLATES ===
  createTemplate(template: InsertTemplate): Promise<Template>;
  getTemplates(tenantId: string): Promise<Template[]>;
  getTemplate(id: string, tenantId: string): Promise<Template | undefined>;
  updateTemplate(id: string, tenantId: string, updates: { name?: string; sector?: string; description?: string | null }): Promise<Template | undefined>;
  deleteTemplate(id: string, tenantId: string): Promise<void>;
  updateTemplateFieldsCount(templateId: string, count: number): Promise<void>;
  
  // Template Fields
  createTemplateField(field: InsertTemplateField): Promise<TemplateField>;
  getTemplateFields(templateId: string, tenantId: string): Promise<TemplateField[]>;
  updateTemplateField(fieldId: string, templateId: string, tenantId: string, updates: { label?: string; fieldType?: string; tab?: string | null }): Promise<TemplateField | undefined>;
  deleteTemplateField(fieldId: string, templateId: string, tenantId: string): Promise<void>;
  
  // === RELATÓRIOS ===
  getDREData(periodId: string, tenantId: string): Promise<any>;
  getDREComparatives(branchId: string, periodId: string, tenantId: string, comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'): Promise<any>;
  getBalanceSheetData(periodId: string, tenantId: string): Promise<any>;
  getBalanceSheetComparatives(branchId: string, periodId: string, tenantId: string, comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'): Promise<any>;
  
  // === MAPEAMENTOS DE SEMANTIC KEYS ===
  getBalanceSheetMappings(tenantId: string | null): Promise<any[]>;
  getDreMappings(tenantId: string | null): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  
  // === VALIDAÇÃO DE SEGURANÇA ===
  
  /**
   * Valida se o role é permitido
   * Lança erro se role inválido for fornecido
   */
  private validateUserRole(role: string): UserRole {
    const result = userRoleSchema.safeParse(role);
    if (!result.success) {
      throw new Error(`Role inválido: ${role}. Roles permitidos: ${USER_ROLES.join(', ')}`);
    }
    return result.data;
  }
  
  /**
   * Gera slug limpo a partir de um label
   * Helper privado para generateSemanticKey
   * 
   * Exemplo: "Caixa Geral" → "caixa_geral"
   */
  private generateCleanSlug(label: string): string {
    let slug = label.toLowerCase();
    
    // Remover acentos
    slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    // Substituir separadores por underscore
    slug = slug.replace(/[\s\-()\/\.]/g, '_');
    
    // Remover caracteres especiais
    slug = slug.replace(/[^a-z0-9_]/g, '');
    
    // Remover underscores múltiplos
    slug = slug.replace(/_+/g, '_');
    
    // Remover underscores no início e fim
    slug = slug.replace(/^_+|_+$/g, '');
    
    // Fallback se vazio
    return slug || 'field';
  }

  /**
   * Gera semantic_key única dentro de um conjunto de keys existentes
   * 
   * SÍNCRONO: Recebe set de keys já existentes no scope (templateId ou formId)
   * DETERMINÍSTICO: Mesma label + mesmo set → mesmo resultado
   * ÚNICO: Adiciona sufixo numérico apenas quando necessário
   * 
   * Exemplos:
   * - generateSemanticKey("Caixa Geral", new Set()) → "caixa_geral"
   * - generateSemanticKey("Caixa Geral", new Set(["caixa_geral"])) → "caixa_geral_1"
   * 
   * @param label - Label do campo
   * @param existingKeys - Set de semantic_keys já existentes no scope
   * @returns semantic_key única
   */
  private generateSemanticKey(label: string, existingKeys: Set<string>): string {
    const baseSlug = this.generateCleanSlug(label);
    
    // Se o slug base não existe, usar ele
    if (!existingKeys.has(baseSlug)) {
      return baseSlug;
    }
    
    // Se existe, encontrar o próximo sufixo numérico disponível
    let suffix = 1;
    while (existingKeys.has(`${baseSlug}_${suffix}`)) {
      suffix++;
    }
    
    return `${baseSlug}_${suffix}`;
  }
  
  // === USUÁRIOS ===
  async getUser(id: string): Promise<User | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Validar role antes de prosseguir
    const validRole = this.validateUserRole(insertUser.role || "user");
    
    // Hash da senha antes de salvar
    const hashedPassword = await this.hashPassword(insertUser.password);
    
    const result = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
        role: validRole
      })
      .returning();
    
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    // Validar role se estiver sendo atualizado (verificar presença da chave, não truthiness)
    let processedUpdates = { ...updates };
    if ('role' in updates && updates.role !== undefined) {
      processedUpdates.role = this.validateUserRole(updates.role);
    }
    
    const result = await db
      .update(users)
      .set({ ...processedUpdates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    return result[0];
  }

  // === TENANTS ===
  async getTenant(id: string): Promise<Tenant | undefined> {
    const result = await db
      .select()
      .from(tenants)
      .where(eq(tenants.id, id))
      .limit(1);
    
    return result[0];
  }

  async getTenantByUser(userId: string): Promise<Tenant | undefined> {
    const result = await db
      .select({
        id: tenants.id,
        name: tenants.name,
        cnpj: tenants.cnpj,
        industry: tenants.industry,
        size: tenants.size,
        createdAt: tenants.createdAt,
        updatedAt: tenants.updatedAt
      })
      .from(tenants)
      .innerJoin(users, eq(users.tenantId, tenants.id))
      .where(eq(users.id, userId))
      .limit(1);
    
    return result[0];
  }

  async createTenant(insertTenant: InsertTenant): Promise<Tenant> {
    const result = await db
      .insert(tenants)
      .values(insertTenant)
      .returning();
    
    return result[0];
  }

  // === SESSÕES ===
  async createSession(insertSession: InsertSession): Promise<Session> {
    const result = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    
    return result[0];
  }

  async getSession(sessionId: string): Promise<Session | undefined> {
    const result = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);
    
    const session = result[0];
    
    // Verificar se não expirou
    if (session && session.expiresAt < new Date()) {
      // Sessão expirada, remover e retornar undefined
      await this.deleteSession(sessionId);
      return undefined;
    }
    
    return session;
  }

  async deleteSession(sessionId: string): Promise<void> {
    await db
      .delete(sessions)
      .where(eq(sessions.id, sessionId));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await db
      .delete(sessions)
      .where(eq(sessions.userId, userId));
  }

  // === AUTENTICAÇÃO ===
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async updateUserPassword(userId: string, newPasswordHash: string): Promise<void> {
    await db
      .update(users)
      .set({ password: newPasswordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // === PASSWORD RESET ===
  
  async createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    await db
      .insert(passwordResetTokens)
      .values({
        token,
        userId,
        expiresAt,
      });
  }

  async getPasswordResetToken(token: string): Promise<{userId: string, expiresAt: Date, used: boolean} | undefined> {
    const result = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token))
      .limit(1);
    
    if (result.length === 0) {
      return undefined;
    }
    
    return {
      userId: result[0].userId,
      expiresAt: result[0].expiresAt,
      used: result[0].used,
    };
  }

  async markPasswordResetTokenAsUsed(token: string): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.token, token));
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));
  }

  // === MULTI-TENANT MELHORADO ===
  
  /**
   * Cria tenant e usuário em uma transação atômica
   * Evita dados órfãos em caso de falha
   */
  async createTenantWithUser(
    tenantData: InsertTenant, 
    userData: Omit<InsertUser, 'tenantId'>
  ): Promise<{tenant: Tenant, user: User}> {
    return await db.transaction(async (tx) => {
      // Primeiro criar o tenant
      const [tenant] = await tx
        .insert(tenants)
        .values(tenantData)
        .returning();
      
      // Hash da senha antes de salvar
      const hashedPassword = await this.hashPassword(userData.password);
      
      // Criar usuário vinculado ao tenant (SEMPRE admin - primeiro usuário)
      const [user] = await tx
        .insert(users)
        .values({
          ...userData,
          password: hashedPassword,
          tenantId: tenant.id,
          role: "admin" // SEMPRE admin para primeiro usuário - não aceita role do cliente
        })
        .returning();
      
      return { tenant, user };
    });
  }

  /**
   * Busca usuários de um tenant específico
   * Garante isolamento multi-tenant
   */
  async getUsersInTenant(tenantId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.tenantId, tenantId));
  }

  /**
   * Limpa sessões expiradas do banco
   * Retorna número de sessões removidas
   */
  async cleanExpiredSessions(): Promise<number> {
    const result = await db
      .delete(sessions)
      .where(lt(sessions.expiresAt, new Date()))
      .returning({ id: sessions.id });
    
    return result.length;
  }

  // === DADOS FINANCEIROS ===

  // Períodos Financeiros
  async createFinancialPeriod(period: InsertFinancialPeriod): Promise<FinancialPeriodType> {
    const result = await db
      .insert(financialPeriods)
      .values(period)
      .returning();
    
    return result[0];
  }

  async getFinancialPeriod(id: string, tenantId: string): Promise<FinancialPeriodType | undefined> {
    const result = await db
      .select()
      .from(financialPeriods)
      .where(and(eq(financialPeriods.id, id), eq(financialPeriods.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getFinancialPeriodsForTenant(tenantId: string): Promise<FinancialPeriodType[]> {
    return await db
      .select()
      .from(financialPeriods)
      .where(eq(financialPeriods.tenantId, tenantId));
  }

  async updateFinancialPeriod(id: string, tenantId: string, updates: Partial<FinancialPeriodType>): Promise<FinancialPeriodType | undefined> {
    const result = await db
      .update(financialPeriods)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(financialPeriods.id, id), eq(financialPeriods.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteFinancialPeriod(id: string, tenantId: string): Promise<void> {
    await db
      .delete(financialPeriods)
      .where(and(eq(financialPeriods.id, id), eq(financialPeriods.tenantId, tenantId)));
  }

  // Documentos Financeiros
  async createFinancialDocument(document: InsertFinancialDocument): Promise<FinancialDocument> {
    const result = await db
      .insert(financialDocuments)
      .values(document)
      .returning();
    
    return result[0];
  }

  async getFinancialDocument(id: string, tenantId: string): Promise<FinancialDocument | undefined> {
    const result = await db
      .select()
      .from(financialDocuments)
      .where(and(eq(financialDocuments.id, id), eq(financialDocuments.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getFinancialDocumentsForTenant(tenantId: string): Promise<FinancialDocument[]> {
    return await db
      .select()
      .from(financialDocuments)
      .where(eq(financialDocuments.tenantId, tenantId));
  }

  async updateFinancialDocument(id: string, tenantId: string, updates: Partial<FinancialDocument>): Promise<FinancialDocument | undefined> {
    const result = await db
      .update(financialDocuments)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(financialDocuments.id, id), eq(financialDocuments.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteFinancialDocument(id: string, tenantId: string): Promise<void> {
    await db
      .delete(financialDocuments)
      .where(and(eq(financialDocuments.id, id), eq(financialDocuments.tenantId, tenantId)));
  }

  // DRE (Demonstração do Resultado do Exercício)
  async createDreAccount(dre: InsertDreAccount): Promise<DreAccount> {
    const result = await db
      .insert(dreAccounts)
      .values(dre)
      .returning();
    
    return result[0];
  }

  async getDreAccount(id: string, tenantId: string): Promise<DreAccount | undefined> {
    const result = await db
      .select()
      .from(dreAccounts)
      .where(and(eq(dreAccounts.id, id), eq(dreAccounts.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getDreAccountsForTenant(tenantId: string): Promise<DreAccount[]> {
    return await db
      .select()
      .from(dreAccounts)
      .where(eq(dreAccounts.tenantId, tenantId));
  }

  async getDreAccountsForPeriod(periodId: string, tenantId: string): Promise<DreAccount[]> {
    return await db
      .select()
      .from(dreAccounts)
      .where(and(eq(dreAccounts.periodId, periodId), eq(dreAccounts.tenantId, tenantId)));
  }

  async updateDreAccount(id: string, tenantId: string, updates: Partial<DreAccount>): Promise<DreAccount | undefined> {
    const result = await db
      .update(dreAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(dreAccounts.id, id), eq(dreAccounts.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteDreAccount(id: string, tenantId: string): Promise<void> {
    await db
      .delete(dreAccounts)
      .where(and(eq(dreAccounts.id, id), eq(dreAccounts.tenantId, tenantId)));
  }

  // Balanço Patrimonial
  async createBalanceSheetAccount(balance: InsertBalanceSheetAccount): Promise<BalanceSheetAccount> {
    const result = await db
      .insert(balanceSheetAccounts)
      .values(balance)
      .returning();
    
    return result[0];
  }

  async getBalanceSheetAccount(id: string, tenantId: string): Promise<BalanceSheetAccount | undefined> {
    const result = await db
      .select()
      .from(balanceSheetAccounts)
      .where(and(eq(balanceSheetAccounts.id, id), eq(balanceSheetAccounts.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getBalanceSheetAccountsForTenant(tenantId: string): Promise<BalanceSheetAccount[]> {
    return await db
      .select()
      .from(balanceSheetAccounts)
      .where(eq(balanceSheetAccounts.tenantId, tenantId));
  }

  async getBalanceSheetAccountsForPeriod(periodId: string, tenantId: string): Promise<BalanceSheetAccount[]> {
    return await db
      .select()
      .from(balanceSheetAccounts)
      .where(and(eq(balanceSheetAccounts.periodId, periodId), eq(balanceSheetAccounts.tenantId, tenantId)));
  }

  async updateBalanceSheetAccount(id: string, tenantId: string, updates: Partial<BalanceSheetAccount>): Promise<BalanceSheetAccount | undefined> {
    const result = await db
      .update(balanceSheetAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(balanceSheetAccounts.id, id), eq(balanceSheetAccounts.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteBalanceSheetAccount(id: string, tenantId: string): Promise<void> {
    await db
      .delete(balanceSheetAccounts)
      .where(and(eq(balanceSheetAccounts.id, id), eq(balanceSheetAccounts.tenantId, tenantId)));
  }

  // Fluxo de Caixa
  async createCashFlowAccount(cashFlow: InsertCashFlowAccount): Promise<CashFlowAccount> {
    const result = await db
      .insert(cashFlowAccounts)
      .values(cashFlow)
      .returning();
    
    return result[0];
  }

  async getCashFlowAccount(id: string, tenantId: string): Promise<CashFlowAccount | undefined> {
    const result = await db
      .select()
      .from(cashFlowAccounts)
      .where(and(eq(cashFlowAccounts.id, id), eq(cashFlowAccounts.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getCashFlowAccountsForTenant(tenantId: string): Promise<CashFlowAccount[]> {
    return await db
      .select()
      .from(cashFlowAccounts)
      .where(eq(cashFlowAccounts.tenantId, tenantId));
  }

  async getCashFlowAccountsForPeriod(periodId: string, tenantId: string): Promise<CashFlowAccount[]> {
    return await db
      .select()
      .from(cashFlowAccounts)
      .where(and(eq(cashFlowAccounts.periodId, periodId), eq(cashFlowAccounts.tenantId, tenantId)));
  }

  async updateCashFlowAccount(id: string, tenantId: string, updates: Partial<CashFlowAccount>): Promise<CashFlowAccount | undefined> {
    const result = await db
      .update(cashFlowAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(cashFlowAccounts.id, id), eq(cashFlowAccounts.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteCashFlowAccount(id: string, tenantId: string): Promise<void> {
    await db
      .delete(cashFlowAccounts)
      .where(and(eq(cashFlowAccounts.id, id), eq(cashFlowAccounts.tenantId, tenantId)));
  }

  // Centro de Custos
  async createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter> {
    const result = await db
      .insert(costCenters)
      .values(costCenter)
      .returning();
    
    return result[0];
  }

  async getCostCenter(id: string, tenantId: string): Promise<CostCenter | undefined> {
    const result = await db
      .select()
      .from(costCenters)
      .where(and(eq(costCenters.id, id), eq(costCenters.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getCostCentersForTenant(tenantId: string): Promise<CostCenter[]> {
    return await db
      .select()
      .from(costCenters)
      .where(eq(costCenters.tenantId, tenantId));
  }

  async updateCostCenter(id: string, tenantId: string, updates: Partial<CostCenter>): Promise<CostCenter | undefined> {
    const result = await db
      .update(costCenters)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(costCenters.id, id), eq(costCenters.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteCostCenter(id: string, tenantId: string): Promise<void> {
    await db
      .delete(costCenters)
      .where(and(eq(costCenters.id, id), eq(costCenters.tenantId, tenantId)));
  }

  // Despesas por Centro de Custo
  async createCostCenterExpense(expense: InsertCostCenterExpense): Promise<CostCenterExpense> {
    const result = await db
      .insert(costCenterExpenses)
      .values(expense)
      .returning();
    
    return result[0];
  }

  async getCostCenterExpense(id: string, tenantId: string): Promise<CostCenterExpense | undefined> {
    const result = await db
      .select()
      .from(costCenterExpenses)
      .where(and(eq(costCenterExpenses.id, id), eq(costCenterExpenses.tenantId, tenantId)))
      .limit(1);
    
    return result[0];
  }

  async getCostCenterExpensesForTenant(tenantId: string): Promise<CostCenterExpense[]> {
    return await db
      .select()
      .from(costCenterExpenses)
      .where(eq(costCenterExpenses.tenantId, tenantId));
  }

  async getCostCenterExpensesForPeriod(periodId: string, tenantId: string): Promise<CostCenterExpense[]> {
    return await db
      .select()
      .from(costCenterExpenses)
      .where(and(eq(costCenterExpenses.periodId, periodId), eq(costCenterExpenses.tenantId, tenantId)));
  }

  async getCostCenterExpensesForCostCenter(costCenterId: string, tenantId: string): Promise<CostCenterExpense[]> {
    return await db
      .select()
      .from(costCenterExpenses)
      .where(and(eq(costCenterExpenses.costCenterId, costCenterId), eq(costCenterExpenses.tenantId, tenantId)));
  }

  async updateCostCenterExpense(id: string, tenantId: string, updates: Partial<CostCenterExpense>): Promise<CostCenterExpense | undefined> {
    const result = await db
      .update(costCenterExpenses)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(costCenterExpenses.id, id), eq(costCenterExpenses.tenantId, tenantId)))
      .returning();
    
    return result[0];
  }

  async deleteCostCenterExpense(id: string, tenantId: string): Promise<void> {
    await db
      .delete(costCenterExpenses)
      .where(and(eq(costCenterExpenses.id, id), eq(costCenterExpenses.tenantId, tenantId)));
  }

  // === SISTEMA DE ENTRADA MANUAL (NOVO) ===

  // Filiais
  async createBranch(branch: InsertBranch): Promise<Branch> {
    const result = await db
      .insert(branches)
      .values(branch)
      .returning();
    return result[0];
  }

  async getBranchesByTenant(tenantId: string): Promise<Branch[]> {
    return await db
      .select()
      .from(branches)
      .where(eq(branches.tenantId, tenantId));
  }

  async getBranch(id: string, tenantId: string): Promise<Branch | undefined> {
    const result = await db
      .select()
      .from(branches)
      .where(and(eq(branches.id, id), eq(branches.tenantId, tenantId)))
      .limit(1);
    return result[0];
  }

  async updateBranch(id: string, tenantId: string, updates: Partial<Branch>): Promise<Branch | undefined> {
    const result = await db
      .update(branches)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(branches.id, id), eq(branches.tenantId, tenantId)))
      .returning();
    return result[0];
  }

  // Períodos
  async createManualPeriod(period: InsertManualEntryPeriod): Promise<ManualEntryPeriod> {
    const result = await db
      .insert(manualEntryPeriods)
      .values(period)
      .returning();
    return result[0];
  }

  async getManualPeriodsByBranch(branchId: string, tenantId: string): Promise<ManualEntryPeriod[]> {
    return await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(eq(manualEntryPeriods.branchId, branchId), eq(branches.tenantId, tenantId)))
      .then(rows => rows.map(r => r.manual_entry_periods));
  }

  async getManualPeriod(id: string, tenantId: string): Promise<ManualEntryPeriod | undefined> {
    const result = await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(eq(manualEntryPeriods.id, id), eq(branches.tenantId, tenantId)))
      .limit(1);
    return result[0]?.manual_entry_periods;
  }

  // Formulários
  async createManualForm(form: InsertManualForm): Promise<ManualForm> {
    const result = await db
      .insert(manualForms)
      .values(form)
      .returning();
    return result[0];
  }

  async getManualFormByPeriod(periodId: string, tenantId: string): Promise<ManualForm | undefined> {
    const result = await db
      .select()
      .from(manualForms)
      .innerJoin(manualEntryPeriods, eq(manualForms.periodId, manualEntryPeriods.id))
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(eq(manualForms.periodId, periodId), eq(branches.tenantId, tenantId)))
      .limit(1);
    return result[0]?.manual_forms;
  }

  async updateManualFormStatus(formId: string, tenantId: string, status: string, userId?: string): Promise<ManualForm | undefined> {
    const updates: any = { status, updatedAt: new Date() };
    if (status === 'SUBMITTED' && userId) {
      updates.submittedAt = new Date();
      updates.submittedBy = userId;
    }
    
    const result = await db
      .update(manualForms)
      .set(updates)
      .where(eq(manualForms.id, formId))
      .returning();
    return result[0];
  }

  // Campos
  async createManualField(field: InsertManualField): Promise<ManualField> {
    let semanticKey = field.semanticKey;
    
    // Se semanticKey não foi fornecida, gerar automaticamente
    if (!semanticKey) {
      // Buscar semantic_keys já existentes neste form
      const existingFields = await db
        .select({ semanticKey: manualFields.semanticKey })
        .from(manualFields)
        .where(eq(manualFields.formId, field.formId));
      
      const existingKeys = new Set(existingFields.map(f => f.semanticKey));
      semanticKey = this.generateSemanticKey(field.label, existingKeys);
    }
    
    const result = await db
      .insert(manualFields)
      .values({
        ...field,
        semanticKey
      })
      .returning();
    return result[0];
  }

  async getManualFieldById(fieldId: string, tenantId: string): Promise<ManualField | undefined> {
    // Validar tenant: field → form → period → branch → tenant
    const result = await db
      .select({
        field: manualFields
      })
      .from(manualFields)
      .innerJoin(manualForms, eq(manualFields.formId, manualForms.id))
      .innerJoin(manualEntryPeriods, eq(manualForms.periodId, manualEntryPeriods.id))
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualFields.id, fieldId),
        eq(branches.tenantId, tenantId)
      ))
      .limit(1);
    
    return result[0]?.field;
  }

  async getManualFieldsByForm(formId: string, tenantId: string): Promise<ManualField[]> {
    // Validar tenant: form → period → branch → tenant
    const result = await db
      .select({
        field: manualFields
      })
      .from(manualFields)
      .innerJoin(manualForms, eq(manualFields.formId, manualForms.id))
      .innerJoin(manualEntryPeriods, eq(manualForms.periodId, manualEntryPeriods.id))
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualFields.formId, formId),
        eq(branches.tenantId, tenantId)
      ))
      .orderBy(manualFields.displayOrder);
    
    return result.map(r => r.field);
  }

  async getManualFieldsByTab(formId: string, tabName: string, tenantId: string): Promise<ManualField[]> {
    // Validar tenant: form → period → branch → tenant
    const result = await db
      .select({
        field: manualFields
      })
      .from(manualFields)
      .innerJoin(manualForms, eq(manualFields.formId, manualForms.id))
      .innerJoin(manualEntryPeriods, eq(manualForms.periodId, manualEntryPeriods.id))
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualFields.formId, formId),
        eq(manualFields.tabName, tabName),
        eq(branches.tenantId, tenantId)
      ))
      .orderBy(manualFields.displayOrder);
    
    return result.map(r => r.field);
  }

  async updateManualFieldLabel(fieldId: string, tenantId: string, newLabel: string): Promise<ManualField | undefined> {
    // Validar tenant antes de atualizar
    const field = await this.getManualFieldById(fieldId, tenantId);
    if (!field) {
      throw new Error("Campo não encontrado ou não pertence ao tenant");
    }
    
    const result = await db
      .update(manualFields)
      .set({ label: newLabel, updatedAt: new Date() })
      .where(eq(manualFields.id, fieldId))
      .returning();
    return result[0];
  }

  async deleteManualField(fieldId: string, tenantId: string): Promise<void> {
    // Validar tenant antes de deletar
    const field = await this.getManualFieldById(fieldId, tenantId);
    if (!field) {
      throw new Error("Campo não encontrado ou não pertence ao tenant");
    }
    
    await db
      .delete(manualFields)
      .where(eq(manualFields.id, fieldId));
  }

  // Valores
  async saveManualFieldValue(value: InsertManualFieldValue): Promise<ManualFieldValue> {
    const result = await db
      .insert(manualFieldValues)
      .values(value)
      .returning();
    return result[0];
  }

  async getManualFieldValues(fieldId: string, tenantId: string, periodId?: string): Promise<ManualFieldValue[]> {
    if (!periodId) {
      // Sem periodId, retorna todos os valores
      return await db
        .select()
        .from(manualFieldValues)
        .where(eq(manualFieldValues.fieldId, fieldId))
        .orderBy(desc(manualFieldValues.updatedAt));
    }
    
    // Com periodId, faz JOIN para filtrar valores apenas do período específico
    const result = await db
      .select({
        id: manualFieldValues.id,
        fieldId: manualFieldValues.fieldId,
        value: manualFieldValues.value,
        valueType: manualFieldValues.valueType,
        componentKey: manualFieldValues.componentKey,
        createdAt: manualFieldValues.createdAt,
        updatedAt: manualFieldValues.updatedAt,
      })
      .from(manualFieldValues)
      .innerJoin(manualFields, eq(manualFieldValues.fieldId, manualFields.id))
      .innerJoin(manualForms, eq(manualFields.formId, manualForms.id))
      .where(
        and(
          eq(manualFieldValues.fieldId, fieldId),
          eq(manualForms.periodId, periodId)
        )
      )
      .orderBy(desc(manualFieldValues.updatedAt));
    
    return result;
  }

  async deleteManualFieldValues(fieldId: string, tenantId: string): Promise<void> {
    await db
      .delete(manualFieldValues)
      .where(eq(manualFieldValues.fieldId, fieldId));
  }

  // Arquivos
  async attachManualFile(file: InsertManualFieldFile): Promise<ManualFieldFile> {
    const result = await db
      .insert(manualFieldFiles)
      .values(file)
      .returning();
    return result[0];
  }

  async getManualFieldFiles(fieldId: string, tenantId: string): Promise<ManualFieldFile[]> {
    return await db
      .select()
      .from(manualFieldFiles)
      .where(eq(manualFieldFiles.fieldId, fieldId));
  }

  async deleteManualFile(fileId: string, tenantId: string): Promise<void> {
    await db
      .delete(manualFieldFiles)
      .where(eq(manualFieldFiles.id, fileId));
  }

  // Linhas de Tabelas
  async saveManualTableRow(row: InsertManualTableRow): Promise<ManualTableRow> {
    const result = await db
      .insert(manualTableRows)
      .values(row)
      .returning();
    return result[0];
  }

  async getManualTableRows(fieldId: string, tenantId: string): Promise<ManualTableRow[]> {
    return await db
      .select()
      .from(manualTableRows)
      .where(eq(manualTableRows.fieldId, fieldId))
      .orderBy(manualTableRows.rowIndex);
  }

  async deleteManualTableRow(rowId: string, tenantId: string): Promise<void> {
    await db
      .delete(manualTableRows)
      .where(eq(manualTableRows.id, rowId));
  }
  
  // === TEMPLATES ===
  
  async createTemplate(template: InsertTemplate): Promise<Template> {
    const result = await db
      .insert(templates)
      .values(template)
      .returning();
    return result[0];
  }
  
  async getTemplates(tenantId: string): Promise<Template[]> {
    return await db
      .select()
      .from(templates)
      .where(eq(templates.tenantId, tenantId))
      .orderBy(templates.createdAt);
  }
  
  async getTemplate(id: string, tenantId: string): Promise<Template | undefined> {
    const result = await db
      .select()
      .from(templates)
      .where(and(
        eq(templates.id, id),
        eq(templates.tenantId, tenantId)
      ))
      .limit(1);
    return result[0];
  }
  
  async deleteTemplate(id: string, tenantId: string): Promise<void> {
    await db
      .delete(templateFields)
      .where(eq(templateFields.templateId, id));
    
    await db
      .delete(templates)
      .where(and(
        eq(templates.id, id),
        eq(templates.tenantId, tenantId)
      ));
  }
  
  async updateTemplateFieldsCount(templateId: string, count: number): Promise<void> {
    await db
      .update(templates)
      .set({ fieldsCount: count })
      .where(eq(templates.id, templateId));
  }
  
  async updateTemplate(id: string, tenantId: string, updates: { name?: string; sector?: string; description?: string | null }): Promise<Template | undefined> {
    const result = await db
      .update(templates)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(templates.id, id),
        eq(templates.tenantId, tenantId)
      ))
      .returning();
    return result[0];
  }
  
  async createTemplateField(field: InsertTemplateField): Promise<TemplateField> {
    let semanticKey = field.semanticKey;
    
    // Se semanticKey não foi fornecida, gerar automaticamente
    if (!semanticKey) {
      // Buscar semantic_keys já existentes neste template
      const existingFields = await db
        .select({ semanticKey: templateFields.semanticKey })
        .from(templateFields)
        .where(eq(templateFields.templateId, field.templateId));
      
      const existingKeys = new Set(existingFields.map(f => f.semanticKey));
      semanticKey = this.generateSemanticKey(field.label, existingKeys);
    }
    
    const result = await db
      .insert(templateFields)
      .values({
        ...field,
        semanticKey
      })
      .returning();
    return result[0];
  }
  
  async getTemplateFields(templateId: string, tenantId: string): Promise<TemplateField[]> {
    return await db
      .select({
        id: templateFields.id,
        templateId: templateFields.templateId,
        label: templateFields.label,
        semanticKey: templateFields.semanticKey,
        fieldType: templateFields.fieldType,
        tab: templateFields.tab,
        parentFieldId: templateFields.parentFieldId,
        displayOrder: templateFields.displayOrder,
        isDeductive: templateFields.isDeductive,
        createdAt: templateFields.createdAt
      })
      .from(templateFields)
      .innerJoin(templates, eq(templates.id, templateFields.templateId))
      .where(and(
        eq(templateFields.templateId, templateId),
        eq(templates.tenantId, tenantId)
      ))
      .orderBy(templateFields.displayOrder);
  }
  
  async updateTemplateField(fieldId: string, templateId: string, tenantId: string, updates: { label?: string; fieldType?: string; tab?: string | null }): Promise<TemplateField | undefined> {
    // Verificar se o template pertence ao tenant
    const template = await this.getTemplate(templateId, tenantId);
    if (!template) {
      throw new Error("Template não encontrado ou não pertence ao tenant");
    }
    
    const result = await db
      .update(templateFields)
      .set(updates)
      .where(and(
        eq(templateFields.id, fieldId),
        eq(templateFields.templateId, templateId)
      ))
      .returning();
    
    return result[0];
  }
  
  async deleteTemplateField(fieldId: string, templateId: string, tenantId: string): Promise<void> {
    // Verificar se o template pertence ao tenant
    const template = await this.getTemplate(templateId, tenantId);
    if (!template) {
      throw new Error("Template não encontrado ou não pertence ao tenant");
    }
    
    await db
      .delete(templateFields)
      .where(and(
        eq(templateFields.id, fieldId),
        eq(templateFields.templateId, templateId)
      ));
  }

  // === RELATÓRIOS ===

  // Helper privado: converte centavos (string) → reais (number)
  private parseValue(value: string | null): number {
    return parseInt(value || "0", 10) / 100;
  }

  // Helper privado: busca campo por semantic_key
  private findFieldBySemanticKey(
    fields: ManualField[], 
    semanticKey: string,
    additionalFilter?: (f: ManualField) => boolean
  ): ManualField | undefined {
    return fields.find(f => 
      f.semanticKey === semanticKey && 
      (!additionalFilter || additionalFilter(f))
    );
  }

  // Helper privado: normaliza string removendo acentos e caracteres especiais
  private normalizeString(str: string): string {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/[^a-z0-9\s]/g, ""); // Remove caracteres especiais
  }

  // Helper privado: slugify tab name (uppercase snake case)
  private slugifyTabName(tabName: string): string {
    return tabName
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/\s+/g, "_")            // Espaços → underscores
      .replace(/[^A-Z0-9_]/g, "");     // Remove outros caracteres
  }

  // Helper privado: busca campo por semantic_key com fallback para label (com logging)
  // TODO: Implementar logging estruturado com:
  //   - Logger centralizado (não console.warn)
  //   - Per-request deduplication (Set de context+fieldId)
  //   - Structured JSON payload (context, expectedSemanticKey, fieldId, label, periodId)
  //   - Summary count ao final do request
  //   - Ops dashboard/alerting quando fallback rate > threshold
  private findFieldBySemanticKeyWithFallback(
    fields: ManualField[],
    semanticKey: string,
    labelMatchers: string[],
    context: string,
    tabFilter?: string
  ): ManualField | undefined {
    // Aplicar filtro de tab com normalização slugify
    let searchFields = fields;
    
    if (tabFilter) {
      const normalizedFilter = this.slugifyTabName(tabFilter);
      searchFields = fields.filter(f => this.slugifyTabName(f.tabName) === normalizedFilter);
      
      // Fallback: se filtro retornar vazio, usar todos os campos (com warning)
      if (searchFields.length === 0) {
        console.warn(
          `[TAB_FILTER_EMPTY] ${context} | ` +
          `tabFilter: "${tabFilter}" | ` +
          `Normalized: "${normalizedFilter}" | ` +
          `semanticKey: "${semanticKey}" | ` +
          `Action: Falling back to unfiltered field list`
        );
        searchFields = fields; // Fallback para todos os campos
      }
    }

    // Tentar buscar por semantic_key primeiro
    const bySemanticKey = searchFields.find(f => f.semanticKey === semanticKey);
    if (bySemanticKey) {
      return bySemanticKey;
    }

    // Fallback para label (com normalização de acentos)
    const normalizedMatchers = labelMatchers.map(m => this.normalizeString(m));
    
    const byLabel = searchFields.find(f => {
      const normalizedLabel = this.normalizeString(f.label);
      return normalizedMatchers.some(matcher => normalizedLabel.includes(matcher));
    });

    if (byLabel) {
      console.warn(
        `[SEMANTIC_KEY_FALLBACK] ${context} | ` +
        `Field: "${byLabel.label}" | ` +
        `FieldId: ${byLabel.id} | ` +
        `FormId: ${byLabel.formId} | ` +
        `Tab: ${byLabel.tabName} | ` +
        `Expected semantic_key: "${semanticKey}" | ` +
        `Actual semantic_key: "${byLabel.semanticKey || 'NULL'}"`
      );
    }

    return byLabel;
  }

  // Helper privado: computa DRE a partir de campos e valores  
  // NOVA VERSÃO: Usa mapeamentos dinâmicos da tabela dre_field_mapping
  private async computeDREFromManualDataDynamic(
    allFields: ManualField[],
    valueMap: Map<string, string>,
    periodString: string,
    tenantId: string
  ): Promise<any> {
    // Buscar mapeamentos (tenant-specific ou default)
    let mappings = await this.getDreMappings(tenantId);
    
    // Se não houver mapeamento customizado, usar default
    if (mappings.length === 0) {
      mappings = await this.getDreMappings(null);
    }

    // Calcular valores para cada linha do DRE
    const lineValues: Record<string, number> = {};
    
    for (const mapping of mappings) {
      const value = this.sumSemanticKeys(
        mapping.semanticKeys,
        allFields,
        valueMap,
        mapping.aggregationType
      );
      lineValues[mapping.dreLineCode] = value;
    }

    // Construir estrutura do DRE
    const vendasBrutas = lineValues['1.1'] || 0;
    const devolucoes = lineValues['1.2'] || 0;
    const impostosSobreVendas = lineValues['1.3'] || 0;
    const descontos = lineValues['1.4'] || 0;
    const vendasLiquidas = vendasBrutas - devolucoes - impostosSobreVendas - descontos;

    const cmv = lineValues['2.1'] || 0;
    const comissoes = lineValues['2.2'] || 0;
    const totalCustosVariaveis = cmv + comissoes;

    const margemContribuicao = vendasLiquidas - totalCustosVariaveis;

    // Despesas operacionais = soma de 3.1 (admin) + 3.2 (comercial) + 3.3 (operacionais)
    const despesasAdmin = lineValues['3.1'] || 0;
    const despesasComerciais = lineValues['3.2'] || 0;
    const despesasOperacionaisBase = lineValues['3.3'] || 0;
    const despesasOperacionais = despesasAdmin + despesasComerciais + despesasOperacionaisBase;
    
    const lucroOperacional = margemContribuicao - despesasOperacionais;

    const receitasNaoOp = lineValues['4.1'] || 0;
    const despesasNaoOp = lineValues['4.2'] || 0;
    const saldoNaoOperacional = receitasNaoOp - despesasNaoOp;

    const resultadoLiquidoMensal = lucroOperacional + saldoNaoOperacional;
    const margemLiquida = vendasLiquidas > 0 ? (resultadoLiquidoMensal / vendasLiquidas) * 100 : 0;

    // Buscar categorias de produtos (campos com semantic_key "produto_X" na tab RECEITAS)
    const categorias: Array<{nome: string, valor: number}> = [];
    const receitasFields = allFields.filter(f => f.tabName === "RECEITAS");
    const produtosFields = receitasFields.filter(f => 
      f.semanticKey && f.semanticKey.startsWith("produto_") && f.fieldType === "MONEY"
    );
    
    produtosFields.forEach(field => {
      const value = valueMap.get(field.id);
      if (value) {
        const numericValue = parseFloat(value);
        if (!isNaN(numericValue) && numericValue > 0) {
          categorias.push({
            nome: field.label,
            valor: numericValue
          });
        }
      }
    });

    // Ordenar categorias por valor (maior primeiro)
    categorias.sort((a, b) => b.valor - a.valor);

    // Buscar detalhes de Receitas Não Operacionais
    const receitasNaoOpDetalhes: Array<{nome: string, valor: number}> = [];
    const jurosRecebidosField = allFields.find(f => f.semanticKey === 'juros_recebidos');
    if (jurosRecebidosField) {
      const value = valueMap.get(jurosRecebidosField.id);
      if (value) {
        const numericValue = parseFloat(value);
        if (!isNaN(numericValue) && numericValue !== 0) {
          receitasNaoOpDetalhes.push({ nome: jurosRecebidosField.label, valor: numericValue });
        }
      }
    }

    // Buscar detalhes de Despesas Não Operacionais
    const despesasNaoOpDetalhes: Array<{nome: string, valor: number}> = [];
    const despesasFields = allFields.filter(f => f.tabName === "DESPESAS");
    const jurosPagosField = despesasFields.find(f => f.semanticKey === 'despesa_11');
    if (jurosPagosField) {
      const value = valueMap.get(jurosPagosField.id);
      if (value) {
        const numericValue = parseFloat(value);
        if (!isNaN(numericValue) && numericValue !== 0) {
          despesasNaoOpDetalhes.push({ nome: jurosPagosField.label, valor: numericValue });
        }
      }
    }

    return {
      periodo: periodString,
      vendasBrutas,
      categorias,
      // Campos raiz para compatibilidade com frontend
      devolucoes,
      impostosSobreVendas,
      descontos,
      totalDeducoes: devolucoes + impostosSobreVendas + descontos,
      // Estrutura aninhada para uso futuro
      deducoes: {
        devolucoes,
        impostosSobreVendas,
        descontos,
        total: devolucoes + impostosSobreVendas + descontos
      },
      vendasLiquidas,
      custosVariaveis: {
        cmv,
        comissoes,
        total: totalCustosVariaveis
      },
      margemContribuicao,
      despesasOperacionais,
      totalDespesasOperacionais: despesasOperacionais,
      despesasDetalhadas: {
        administrativas: despesasAdmin,
        comerciais: despesasComerciais,
        operacionais: despesasOperacionaisBase,
        total: despesasOperacionais
      },
      lucroOperacional,
      receitasNaoOperacionais: {
        total: receitasNaoOp,
        detalhes: receitasNaoOpDetalhes
      },
      despesasNaoOperacionais: {
        total: despesasNaoOp,
        detalhes: despesasNaoOpDetalhes
      },
      saldoNaoOperacional,
      resultadoLiquidoMensal,
      margemLiquida
    };
  }

  // Helper privado: computa DRE a partir de campos e valores
  // VERSÃO ANTIGA: Usa lógica hardcoded com semantic_key (DEPRECADA - manter por compatibilidade)
  private computeDREFromManualData(
    allFields: ManualField[], 
    valueMap: Map<string, string>, 
    periodString: string
  ): any {
    const parseValue = this.parseValue.bind(this);

    // Processar RECEITAS
    const receitasFields = allFields.filter(f => f.tabName === "RECEITAS");
    
    // Encontrar campos pais de RECEITAS (usar semantic_key para estabilidade)
    const receitasVendasParent = receitasFields.find(f => 
      (f.semanticKey === "receitas_de_vendas" || f.label === "Receitas de Vendas") && !f.parentFieldId
    );
    const receitasNaoOpParent = receitasFields.find(f => 
      (f.semanticKey === "receitas_nao_operacionais" || f.label === "Receitas Não Operacionais") && !f.parentFieldId
    );

    // Categorias de vendas (calcular somando filhos MONEY de cada categoria CALCULATED)
    const categorias: Array<{nome: string, valor: number}> = [];
    let vendasBrutas = 0;
    let devolucoes = 0;
    let descontos = 0;

    if (receitasVendasParent) {
      // Buscar campos CALCULATED (categorias principais como "Pães e Salgados", "Bebidas", etc.)
      const categoriasCalculatedFields = receitasFields.filter(f => 
        f.parentFieldId === receitasVendasParent.id && 
        f.fieldType === "CALCULATED"
      );

      // Para cada categoria CALCULATED, somar seus filhos MONEY
      categoriasCalculatedFields.forEach(categoriaField => {
        // Buscar campos MONEY filhos desta categoria
        const filhosMoney = receitasFields.filter(f => 
          f.parentFieldId === categoriaField.id && 
          f.fieldType === "MONEY"
        );

        let totalCategoria = 0;
        filhosMoney.forEach(filho => {
          const valorFilho = parseValue(valueMap.get(filho.id) || "0");
          totalCategoria += Math.abs(valorFilho); // Sempre positivo para somar
        });

        if (totalCategoria > 0) {
          categorias.push({
            nome: categoriaField.label,
            valor: totalCategoria
          });
          vendasBrutas += totalCategoria;
        }
      });

      // Buscar campos MONEY dedutivos diretos (Devoluções, Descontos) - filhos diretos de "Receitas de Vendas"
      const dedutivosFields = receitasFields.filter(f => 
        f.parentFieldId === receitasVendasParent.id && 
        f.fieldType === "MONEY"
      );

      dedutivosFields.forEach(field => {
        const valor = parseValue(valueMap.get(field.id) || "0");
        const valorAbs = Math.abs(valor);
        
        // Detectar se é dedutivo pela flag ou valor negativo
        const isDedutivo = field.isDeductive || valor < 0;
        
        if (isDedutivo && valorAbs > 0) {
          // Classificar usando semantic_key com fallback para label
          const hasSemanticKey = field.semanticKey && field.semanticKey.trim() !== "";
          let isDesconto = false;
          
          if (hasSemanticKey) {
            // Preferir semantic_key
            isDesconto = field.semanticKey.includes("desconto") || 
                        field.semanticKey === DRE_SEMANTIC_KEYS.receitas.descontosCondicionais;
          } else {
            // Fallback para label se semantic_key não existir
            isDesconto = field.label.toLowerCase().includes("desconto");
          }
          
          if (isDesconto) {
            descontos += valorAbs;
          } else {
            devolucoes += valorAbs;
          }
        }
      });
    }

    const vendasLiquidas = vendasBrutas - devolucoes - descontos;

    // Receitas Não Operacionais
    const receitasNaoOpDetalhes: Array<{nome: string, valor: number}> = [];
    let receitasNaoOpTotal = 0;

    if (receitasNaoOpParent) {
      const recNaoOpFields = receitasFields.filter(f => 
        f.parentFieldId === receitasNaoOpParent.id && 
        f.fieldType === "MONEY"
      );

      recNaoOpFields.forEach(field => {
        const valor = parseValue(valueMap.get(field.id) || "0");
        receitasNaoOpDetalhes.push({
          nome: field.label,
          valor: valor
        });
        receitasNaoOpTotal += valor;
      });
    }

    // 6. Processar CUSTOS VARIÁVEIS
    const custosVariaveisFields = allFields.filter(f => f.tabName === "CUSTOS_VARIAVEIS");
    
    let cmv = 0;
    let impostos = 0;
    let comissoes = 0;

    // Buscar CMV (usando semantic_key com fallback)
    const cmvField = this.findFieldBySemanticKeyWithFallback(
      allFields,
      DRE_SEMANTIC_KEYS.custos.cmv,
      ["cmv", "custo", "mercadorias vendidas"],
      "computeDRE:CMV",
      "CUSTOS_VARIAVEIS"
    );
    if (cmvField) {
      cmv = parseValue(valueMap.get(cmvField.id) || "0");
    }

    // Buscar Impostos - REGRA: Simples Nacional evita duplicidade tributária
    const impostosParentField = this.findFieldBySemanticKeyWithFallback(
      allFields,
      DRE_SEMANTIC_KEYS.impostosSobreVenda.impostosSobreVenda,
      ["impostos", "tributos"],
      "computeDRE:ImpostosParent",
      "CUSTOS_VARIAVEIS"
    );
    
    if (impostosParentField && (impostosParentField.fieldType === "CALCULATED" || impostosParentField.fieldType === "COMPOSITE")) {
      // Buscar todos os filhos MONEY de "Impostos"
      const impostosFilhos = custosVariaveisFields.filter(f => 
        f.parentFieldId === impostosParentField.id && 
        f.fieldType === "MONEY"
      );
      
      // Verificar se tem Simples Nacional entre os filhos (usando semantic_key)
      const simplesNacionalFilho = this.findFieldBySemanticKeyWithFallback(
        allFields,
        DRE_SEMANTIC_KEYS.impostosSobreVenda.simplesNacional,
        ["simples nacional", "das"],
        "computeDRE:SimplesNacional",
        "CUSTOS_VARIAVEIS"
      );
      
      if (simplesNacionalFilho) {
        const valorSimples = parseValue(valueMap.get(simplesNacionalFilho.id) || "0");
        if (valorSimples > 0) {
          // Empresa no Simples Nacional: DAS já inclui ICMS+PIS+Cofins
          // Usar APENAS Simples Nacional, ignorar ICMS/PIS/Cofins
          impostos = valorSimples;
        } else {
          // Simples zerado, somar os outros impostos (ICMS, PIS, Cofins)
          // Filtrar usando ID do campo Simples Nacional (com guard para evitar erro se não existir)
          impostosFilhos
            .filter(f => !simplesNacionalFilho || f.id !== simplesNacionalFilho.id)
            .forEach(filho => {
              impostos += parseValue(valueMap.get(filho.id) || "0");
            });
        }
      } else {
        // Não tem Simples Nacional, somar todos os impostos normalmente
        impostosFilhos.forEach(filho => {
          impostos += parseValue(valueMap.get(filho.id) || "0");
        });
      }
    } else {
      // Sem campo pai, buscar campo MONEY direto (usando semantic_key)
      const impostosField = this.findFieldBySemanticKeyWithFallback(
        allFields,
        DRE_SEMANTIC_KEYS.impostosSobreVenda.impostosSobreVenda,
        ["impostos", "tributos"],
        "computeDRE:ImpostosDireto",
        "CUSTOS_VARIAVEIS"
      );
      if (impostosField) {
        impostos = parseValue(valueMap.get(impostosField.id) || "0");
      }
    }

    // Buscar Comissões (usando semantic_key)
    const comissoesField = this.findFieldBySemanticKeyWithFallback(
      allFields,
      DRE_SEMANTIC_KEYS.custos.comissoesSobreVenda,
      ["comis", "comissão", "comissoes"],
      "computeDRE:Comissoes",
      "CUSTOS_VARIAVEIS"
    );
    if (comissoesField) {
      comissoes = parseValue(valueMap.get(comissoesField.id) || "0");
    }

    const totalCustosVariaveis = cmv + impostos + comissoes;
    const margemContribuicao = vendasLiquidas - totalCustosVariaveis;

    // 7. Buscar campo pai de Despesas Não Operacionais (usando semantic_key com fallback)
    const allDespesasFields = allFields.filter(f => f.tabName === "DESPESAS");
    const despesasNaoOpParent = this.findFieldBySemanticKeyWithFallback(
      allFields,
      "despesas_nao_operacionais", // Semantic key para despesas não operacionais
      ["não operacion", "despesas não operacionais"],
      "computeDRE:DespesasNaoOp",
      "DESPESAS"
    );

    // 8. Processar DESPESAS NÃO OPERACIONAIS
    const despesasNaoOpDetalhes: Array<{nome: string, valor: number}> = [];
    let despesasNaoOpTotal = 0;

    if (despesasNaoOpParent) {
      const despNaoOpFields = allDespesasFields.filter(f => 
        f.parentFieldId === despesasNaoOpParent.id && 
        f.fieldType === "MONEY"
      );

      despNaoOpFields.forEach(field => {
        const valor = parseValue(valueMap.get(field.id) || "0");
        despesasNaoOpDetalhes.push({
          nome: field.label,
          valor: valor
        });
        despesasNaoOpTotal += valor;
      });
    }

    // 9. Processar DESPESAS OPERACIONAIS (excluir não operacionais)
    const despesasNaoOpIds = new Set(
      despesasNaoOpParent 
        ? allDespesasFields
            .filter(f => f.parentFieldId === despesasNaoOpParent.id)
            .map(f => f.id)
        : []
    );

    const despesasFields = allDespesasFields.filter(f => 
      f.fieldType === "MONEY" &&
      !despesasNaoOpIds.has(f.id) &&
      f.id !== despesasNaoOpParent?.id
    );

    const despesasOperacionais: Array<{nome: string, valor: number}> = [];
    let totalDespesasOperacionais = 0;

    despesasFields.forEach(field => {
      const valor = parseValue(valueMap.get(field.id) || "0");
      despesasOperacionais.push({
        nome: field.label,
        valor: valor
      });
      totalDespesasOperacionais += valor;
    });

    const lucroOperacional = margemContribuicao - totalDespesasOperacionais;
    const saldoNaoOperacional = receitasNaoOpTotal - despesasNaoOpTotal;
    const resultadoLiquidoMensal = lucroOperacional + saldoNaoOperacional;

    // 9. Margem Líquida
    const margemLiquida = vendasLiquidas > 0 ? (resultadoLiquidoMensal / vendasLiquidas) * 100 : 0;

    // 10. Retornar objeto estruturado
    return {
      periodo: periodString,
      vendasBrutas,
      devolucoes,
      descontos,
      vendasLiquidas,
      categorias,
      custosVariaveis: {
        cmv,
        impostos,
        comissoes,
        total: totalCustosVariaveis
      },
      margemContribuicao,
      despesasOperacionais,
      totalDespesasOperacionais,
      lucroOperacional,
      receitasNaoOperacionais: {
        total: receitasNaoOpTotal,
        detalhes: receitasNaoOpDetalhes
      },
      despesasNaoOperacionais: {
        total: despesasNaoOpTotal,
        detalhes: despesasNaoOpDetalhes
      },
      saldoNaoOperacional,
      resultadoLiquidoMensal,
      margemLiquida
    };
  }

  async getDREData(periodId: string, tenantId: string): Promise<any> {
    // 1. Buscar o período e validar tenant
    const period = await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualEntryPeriods.id, periodId),
        eq(branches.tenantId, tenantId)
      ))
      .limit(1);

    if (!period || period.length === 0) {
      throw new Error("Período não encontrado ou não pertence ao tenant");
    }

    const periodData = period[0].manual_entry_periods;
    const periodString = `${String(periodData.month).padStart(2, '0')}/${periodData.year}`;

    // 2. Buscar o formulário associado ao período
    const form = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.periodId, periodId))
      .limit(1);

    if (!form || form.length === 0) {
      throw new Error("Formulário não encontrado para o período");
    }

    const formId = form[0].id;

    // 3. Buscar TODOS os campos do formulário
    const allFields = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.formId, formId));

    // 4. Buscar TODOS os valores de campos
    const fieldIds = allFields.map(f => f.id);
    const allValues = fieldIds.length > 0 
      ? await db
          .select()
          .from(manualFieldValues)
          .where(inArray(manualFieldValues.fieldId, fieldIds))
      : [];

    // 5. Criar mapa de valores por fieldId
    const valueMap = new Map<string, string>();
    allValues.forEach(v => {
      valueMap.set(v.fieldId, v.value);
    });

    // 6. Computar DRE usando o helper dinâmico
    return await this.computeDREFromManualDataDynamic(allFields, valueMap, periodString, tenantId);
  }

  // Helper privado: resolve períodos para comparação
  private async resolveComparisonPeriods(
    branchId: string,
    periodId: string,
    tenantId: string,
    comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'
  ): Promise<string[]> {
    // Buscar o período base
    const basePeriod = await db
      .select()
      .from(manualEntryPeriods)
      .where(eq(manualEntryPeriods.id, periodId))
      .limit(1);

    if (!basePeriod || basePeriod.length === 0) {
      throw new Error("Período base não encontrado");
    }

    const baseYear = basePeriod[0].year;
    const baseMonth = basePeriod[0].month;

    // Buscar todos os períodos da mesma filial, ordenados por year/month DESC
    const allPeriods = await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualEntryPeriods.branchId, branchId),
        eq(branches.tenantId, tenantId)
      ))
      .orderBy(
        desc(manualEntryPeriods.year),
        desc(manualEntryPeriods.month)
      );

    // Filtrar períodos anteriores ao base
    const previousPeriods = allPeriods
      .map(p => p.manual_entry_periods)
      .filter(p => {
        if (p.year < baseYear) return true;
        if (p.year === baseYear && p.month < baseMonth) return true;
        return false;
      })
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });

    let selectedPeriods: string[] = [];

    switch (comparisonType) {
      case 'avg12m':
        selectedPeriods = previousPeriods.slice(0, 12).map(p => p.id);
        break;
      case 'avg6m':
        selectedPeriods = previousPeriods.slice(0, 6).map(p => p.id);
        break;
      case 'avg3m':
        selectedPeriods = previousPeriods.slice(0, 3).map(p => p.id);
        break;
      case 'prev_month':
        if (previousPeriods.length > 0) {
          selectedPeriods = [previousPeriods[0].id];
        }
        break;
      case 'same_month_last_year':
        const targetYear = baseYear - 1;
        const samePeriod = allPeriods
          .map(p => p.manual_entry_periods)
          .find(p => p.year === targetYear && p.month === baseMonth);
        if (samePeriod) {
          selectedPeriods = [samePeriod.id];
        }
        break;
    }

    return selectedPeriods;
  }

  // Helper privado: calcula média de múltiplos DREs
  private calculateAverageDRE(dres: any[]): any {
    if (dres.length === 0) {
      throw new Error("Nenhum DRE fornecido para calcular média");
    }

    if (dres.length === 1) {
      return dres[0];
    }

    const count = dres.length;

    // Calcular média para arrays de categorias/detalhes
    const avgCategorias = new Map<string, number>();
    const avgDespesasOperacionais = new Map<string, number>();
    const avgReceitasNaoOpDetalhes = new Map<string, number>();
    const avgDespesasNaoOpDetalhes = new Map<string, number>();

    dres.forEach(dre => {
      // Categorias de vendas
      dre.categorias?.forEach((cat: any) => {
        avgCategorias.set(
          cat.nome,
          (avgCategorias.get(cat.nome) || 0) + cat.valor
        );
      });

      // Despesas operacionais
      dre.despesasOperacionais?.forEach((desp: any) => {
        avgDespesasOperacionais.set(
          desp.nome,
          (avgDespesasOperacionais.get(desp.nome) || 0) + desp.valor
        );
      });

      // Receitas não operacionais detalhes
      dre.receitasNaoOperacionais?.detalhes?.forEach((rec: any) => {
        avgReceitasNaoOpDetalhes.set(
          rec.nome,
          (avgReceitasNaoOpDetalhes.get(rec.nome) || 0) + rec.valor
        );
      });

      // Despesas não operacionais detalhes
      dre.despesasNaoOperacionais?.detalhes?.forEach((desp: any) => {
        avgDespesasNaoOpDetalhes.set(
          desp.nome,
          (avgDespesasNaoOpDetalhes.get(desp.nome) || 0) + desp.valor
        );
      });
    });

    // Converter maps para arrays com médias
    const categorias = Array.from(avgCategorias.entries()).map(([nome, total]) => ({
      nome,
      valor: total / count
    }));

    const despesasOperacionais = Array.from(avgDespesasOperacionais.entries()).map(([nome, total]) => ({
      nome,
      valor: total / count
    }));

    const receitasNaoOpDetalhes = Array.from(avgReceitasNaoOpDetalhes.entries()).map(([nome, total]) => ({
      nome,
      valor: total / count
    }));

    const despesasNaoOpDetalhes = Array.from(avgDespesasNaoOpDetalhes.entries()).map(([nome, total]) => ({
      nome,
      valor: total / count
    }));

    // Calcular médias dos valores numéricos simples
    const avg = (field: string) => {
      return dres.reduce((sum, dre) => sum + (dre[field] || 0), 0) / count;
    };

    const avgNested = (field1: string, field2: string) => {
      return dres.reduce((sum, dre) => sum + (dre[field1]?.[field2] || 0), 0) / count;
    };

    return {
      periodo: `Média últimos ${count} meses`,
      vendasBrutas: avg('vendasBrutas'),
      devolucoes: avg('devolucoes'),
      descontos: avg('descontos'),
      vendasLiquidas: avg('vendasLiquidas'),
      categorias,
      custosVariaveis: {
        cmv: avgNested('custosVariaveis', 'cmv'),
        impostos: avgNested('custosVariaveis', 'impostos'),
        comissoes: avgNested('custosVariaveis', 'comissoes'),
        total: avgNested('custosVariaveis', 'total')
      },
      margemContribuicao: avg('margemContribuicao'),
      despesasOperacionais,
      totalDespesasOperacionais: avg('totalDespesasOperacionais'),
      lucroOperacional: avg('lucroOperacional'),
      receitasNaoOperacionais: {
        total: avgNested('receitasNaoOperacionais', 'total'),
        detalhes: receitasNaoOpDetalhes
      },
      despesasNaoOperacionais: {
        total: avgNested('despesasNaoOperacionais', 'total'),
        detalhes: despesasNaoOpDetalhes
      },
      saldoNaoOperacional: avg('saldoNaoOperacional'),
      resultadoLiquidoMensal: avg('resultadoLiquidoMensal'),
      margemLiquida: avg('margemLiquida')
    };
  }

  // Método público: obter DRE comparativo
  async getDREComparatives(
    branchId: string,
    periodId: string,
    tenantId: string,
    comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'
  ): Promise<any> {
    // 1. Resolver períodos para comparação
    const periodIds = await this.resolveComparisonPeriods(
      branchId,
      periodId,
      tenantId,
      comparisonType
    );

    if (periodIds.length === 0) {
      throw new Error("Nenhum período encontrado para comparação");
    }

    // 2. Buscar dados de cada período
    const dres: any[] = [];

    for (const pId of periodIds) {
      try {
        // Buscar formulário do período
        const form = await db
          .select()
          .from(manualForms)
          .where(eq(manualForms.periodId, pId))
          .limit(1);

        if (!form || form.length === 0) {
          console.warn(`Formulário não encontrado para período ${pId}, pulando...`);
          continue;
        }

        const formId = form[0].id;

        // Buscar campos e valores
        const allFields = await db
          .select()
          .from(manualFields)
          .where(eq(manualFields.formId, formId));

        const fieldIds = allFields.map(f => f.id);
        const allValues = fieldIds.length > 0 
          ? await db
              .select()
              .from(manualFieldValues)
              .where(inArray(manualFieldValues.fieldId, fieldIds))
          : [];

        // Criar valueMap
        const valueMap = new Map<string, string>();
        allValues.forEach(v => {
          valueMap.set(v.fieldId, v.value);
        });

        // Buscar info do período para periodString
        const periodInfo = await db
          .select()
          .from(manualEntryPeriods)
          .where(eq(manualEntryPeriods.id, pId))
          .limit(1);

        if (periodInfo && periodInfo.length > 0) {
          const pData = periodInfo[0];
          const periodString = `${String(pData.month).padStart(2, '0')}/${pData.year}`;

          // Computar DRE usando helper dinâmico
          const dre = await this.computeDREFromManualDataDynamic(allFields, valueMap, periodString, tenantId);
          dres.push(dre);
        }
      } catch (error) {
        console.error(`Erro ao processar período ${pId}:`, error);
        // Continuar com os outros períodos
      }
    }

    if (dres.length === 0) {
      throw new Error("Nenhum DRE válido encontrado para comparação");
    }

    // 3. Se for tipo avg*, calcular média; senão retornar único período
    if (comparisonType.startsWith('avg')) {
      return this.calculateAverageDRE(dres);
    } else {
      return dres[0];
    }
  }

  // ============= BALANÇO PATRIMONIAL =============

  // Helper: soma valores de múltiplos semantic_keys respeitando polaridade
  private sumSemanticKeys(
    semanticKeys: string[],
    allFields: ManualField[],
    valueMap: Map<string, string>,
    aggregationType: string = 'SUM'
  ): number {
    return semanticKeys.reduce((total, semanticKey) => {
      // Buscar campo pelo semantic_key
      const field = allFields.find(f => f.semanticKey === semanticKey);
      if (!field) return total;

      // Buscar valor
      const value = valueMap.get(field.id);
      if (!value) return total;

      // Valores já estão em reais (não centavos)
      const numericValue = parseFloat(value);
      if (isNaN(numericValue)) return total;

      // Aplicar polaridade baseada no aggregationType do mapeamento (case-insensitive)
      if (aggregationType.toUpperCase() === 'SUBTRACT') {
        // Campos com SUBTRACT são sempre SUBTRAÍDOS (garantir que sejam negativos)
        return total - Math.abs(numericValue);
      }

      // Campos com SUM são somados normalmente
      return total + numericValue;
    }, 0);
  }

  // Helper privado: Computa Balanço Patrimonial a partir dos dados das 8 abas
  // NOVA VERSÃO: Usa mapeamentos dinâmicos da tabela balance_sheet_field_mapping
  private async computeBalanceSheetFromManualDataDynamic(
    allFields: ManualField[],
    valueMap: Map<string, string>,
    periodString: string,
    tenantId: string
  ): Promise<any> {
    // Buscar mapeamentos (tenant-specific ou default)
    let mappings = await this.getBalanceSheetMappings(tenantId);
    
    // Se não houver mapeamento customizado, usar default
    if (mappings.length === 0) {
      mappings = await this.getBalanceSheetMappings(null);
    }

    // Calcular valores para cada linha do balanço
    const lineValues: Record<string, number> = {};
    
    for (const mapping of mappings) {
      const value = this.sumSemanticKeys(
        mapping.semanticKeys,
        allFields,
        valueMap,
        mapping.aggregationType
      );
      lineValues[mapping.balanceLineCode] = value;
    }

    // Construir estrutura do balanço
    // Valores calculados dinamicamente
    const caixaEquivalentes = lineValues['1.1.1'] || 0;
    const contasReceberCP = lineValues['1.1.2'] || 0;
    const estoques = lineValues['1.1.3'] || 0;
    const contasReceberLP = lineValues['1.2.1'] || 0;
    const imobilizado = lineValues['1.2.2'] || 0;
    const contasPagarCP = lineValues['2.1.1'] || 0;
    const contasPagarLP = lineValues['2.2.1'] || 0;

    // Totais
    const ativoCirculante = caixaEquivalentes + contasReceberCP + estoques;
    const ativoNaoCirculante = contasReceberLP + imobilizado;
    const totalAtivo = ativoCirculante + ativoNaoCirculante;
    
    const passivoCirculante = contasPagarCP;
    const passivoNaoCirculante = contasPagarLP;
    const patrimonioLiquido = totalAtivo - passivoCirculante - passivoNaoCirculante;
    const totalPassivo = passivoCirculante + passivoNaoCirculante + patrimonioLiquido;

    // Validação
    const difference = Math.abs(totalAtivo - totalPassivo);
    const isBalanced = difference < 0.01;

    return {
      periodo: periodString,
      ativo: {
        circulante: {
          caixaEquivalentes,
          contasReceber: contasReceberCP,
          estoques,
          total: ativoCirculante
        },
        naoCirculante: {
          contasReceberLP,
          imobilizado,
          total: ativoNaoCirculante
        },
        total: totalAtivo
      },
      passivo: {
        circulante: {
          contasPagar: contasPagarCP,
          total: passivoCirculante
        },
        naoCirculante: {
          contasPagar: contasPagarLP,
          total: passivoNaoCirculante
        },
        total: passivoCirculante + passivoNaoCirculante
      },
      patrimonioLiquido,
      totalPassivo,
      isBalanced,
      warnings: isBalanced ? [] : ['Balanço desbalanceado! Ativo ≠ Passivo + PL']
    };
  }

  // Helper privado: Computa Balanço Patrimonial a partir dos dados das 8 abas
  // VERSÃO ANTIGA: Usa fieldKey hardcoded (DEPRECADA - manter por compatibilidade temporária)
  private computeBalanceSheetFromManualData(
    allFields: ManualField[],
    valueMap: Map<string, string>,
    periodString: string
  ): any {
    // Helper para obter valor numérico de um campo usando fieldKey
    const getFieldValue = (fieldKey: string): number => {
      const field = allFields.find(f => f.fieldKey === fieldKey);
      
      if (!field) return 0;
      
      const value = valueMap.get(field.id);
      if (!value) return 0;
      
      // Valores estão em centavos (string)
      return parseInt(value, 10) / 100;
    };

    // Helper para somar filhos de um campo usando fieldKey do pai
    const sumChildren = (parentFieldKey: string): number => {
      const parent = allFields.find(f => f.fieldKey === parentFieldKey);
      
      if (!parent) return 0;
      
      const children = allFields.filter(f => f.parentFieldId === parent.id);
      
      return children.reduce((sum, child) => {
        const value = valueMap.get(child.id);
        if (!value) return sum;
        return sum + (parseInt(value, 10) / 100);
      }, 0);
    };

    // Validação: verificar se campos críticos existem
    const requiredFieldKeys = [
      'caixa_geral', 'banco_bradesco', 'banco_itau', 'outros_bancos', 'aplicacoes_financeiras',
      'clientes_curto_prazo', 
      'produto_acabado', 'materia_prima', 'produto_em_elaboracao', 'mercadorias_revenda',
      'imoveis', 'veiculos', 'maquinas_equipamentos', 'moveis_utensilios', 'equipamentos_ti', 'depreciacao_acumulada',
      'fornecedores_curto_prazo', 'financiamentos_pc', 'fornecedores_longo_prazo'
    ];

    const missingFields = requiredFieldKeys.filter(key => !allFields.some(f => f.fieldKey === key));
    if (missingFields.length > 0) {
      console.warn(`Balanço Patrimonial: Campos ausentes: ${missingFields.join(', ')}`);
      // Continuar mesmo com campos ausentes (retornarão 0)
    }

    // ATIVO CIRCULANTE
    const caixaGeral = getFieldValue('caixa_geral'); // 1.1
    const bancoBradesco = getFieldValue('banco_bradesco'); // 1.2.1
    const bancoItau = getFieldValue('banco_itau'); // 1.2.2
    const outrosBancos = getFieldValue('outros_bancos'); // 1.2.3
    const bancos = bancoBradesco + bancoItau + outrosBancos; // 1.2 (calculado)
    const aplicacoesFinanceiras = getFieldValue('aplicacoes_financeiras'); // 1.3
    const ativoDisponivel = caixaGeral + bancos + aplicacoesFinanceiras; // Calculado

    const clientesCurtoPrazo = getFieldValue('clientes_curto_prazo'); // 2.1
    const circulante = clientesCurtoPrazo; // Soma (outros itens = 0)

    const produtoAcabado = getFieldValue('produto_acabado'); // 4.1
    const materiaPrima = getFieldValue('materia_prima'); // 4.2
    const produtoEmElaboracao = getFieldValue('produto_em_elaboracao'); // 4.3
    const mercadoriasRevenda = getFieldValue('mercadorias_revenda'); // 4.4
    const estoques = produtoAcabado + materiaPrima + produtoEmElaboracao + mercadoriasRevenda; // 4 (calculado)

    const ativoCirculante = ativoDisponivel + circulante + estoques;

    // ATIVO NÃO CIRCULANTE
    const imoveis = getFieldValue('imoveis'); // 5.1
    const veiculos = getFieldValue('veiculos'); // 5.2
    const maquinasEquipamentos = getFieldValue('maquinas_equipamentos'); // 5.3
    const moveisUtensilios = getFieldValue('moveis_utensilios'); // 5.4
    const equipamentosTI = getFieldValue('equipamentos_ti'); // 5.5
    const depreciacaoAcumulada = getFieldValue('depreciacao_acumulada'); // 5.6 (dedutivo)
    const imobilizado = imoveis + veiculos + maquinasEquipamentos + moveisUtensilios + equipamentosTI - depreciacaoAcumulada;

    const ativoNaoCirculante = imobilizado;

    // TOTAL ATIVO
    const totalAtivo = ativoCirculante + ativoNaoCirculante;

    // PASSIVO CIRCULANTE
    const fornecedoresSalariosCurto = getFieldValue('fornecedores_curto_prazo'); // 3.1
    const financiamentosPC = getFieldValue('financiamentos_pc'); // 3.4
    const passivoCirculante = fornecedoresSalariosCurto + financiamentosPC;

    // PASSIVO NÃO CIRCULANTE
    const fornecedoresSalariosLongo = getFieldValue('fornecedores_longo_prazo'); // 3.2
    const passivoNaoCirculante = fornecedoresSalariosLongo;

    // PATRIMÔNIO LÍQUIDO
    const patrimonioLiquido = totalAtivo - passivoCirculante - passivoNaoCirculante;

    // TOTAL PASSIVO (deve ser igual ao Total Ativo)
    const totalPassivo = passivoCirculante + passivoNaoCirculante + patrimonioLiquido;

    // Validação: Total Ativo === Total Passivo
    const difference = Math.abs(totalAtivo - totalPassivo);
    const isBalanced = difference < 0.01; // Tolerância de 1 centavo

    return {
      periodo: periodString,
      ativo: {
        circulante: {
          disponivel: {
            caixa: caixaGeral,
            bancos: {
              bradesco: bancoBradesco,
              itau: bancoItau,
              outros: outrosBancos,
              total: bancos
            },
            aplicacoes: aplicacoesFinanceiras,
            total: ativoDisponivel
          },
          contasReceber: clientesCurtoPrazo, // Renomeado para consistência
          estoques: {
            produtoAcabado,
            materiaPrima,
            produtoElaboracao: produtoEmElaboracao, // Renomeado
            mercadorias: mercadoriasRevenda, // Renomeado
            total: estoques
          },
          total: ativoCirculante
        },
        naoCirculante: {
          exigivelLongoPrazo: 0, // Sempre 0 no MVP (campo não existe no formulário)
          imobilizado: {
            imoveis,
            veiculos,
            maquinas: maquinasEquipamentos, // Renomeado
            moveis: moveisUtensilios, // Renomeado
            equipamentosTI,
            depreciacaoAcumulada: -depreciacaoAcumulada, // Sempre negativo
            total: imobilizado
          },
          total: ativoNaoCirculante
        },
        total: totalAtivo
      },
      passivo: {
        circulante: {
          fornecedores: fornecedoresSalariosCurto,
          impostos: 0, // Campo não existe no formulário
          financiamentos: financiamentosPC,
          outros: 0, // Campo não existe no formulário
          total: passivoCirculante
        },
        naoCirculante: {
          fornecedores: fornecedoresSalariosLongo,
          impostos: 0, // Campo não existe no formulário
          financiamentos: 0, // Campo não existe no formulário
          outros: 0, // Campo não existe no formulário
          total: passivoNaoCirculante
        },
        total: passivoCirculante + passivoNaoCirculante
      },
      patrimonioLiquido: patrimonioLiquido,
      totalPassivo: totalPassivo,
      isBalanced: isBalanced,
      difference: difference
    };
  }

  async getBalanceSheetData(periodId: string, tenantId: string): Promise<any> {
    // 1. Buscar o período e validar tenant
    const period = await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualEntryPeriods.id, periodId),
        eq(branches.tenantId, tenantId)
      ))
      .limit(1);

    if (!period || period.length === 0) {
      throw new Error("Período não encontrado ou não pertence ao tenant");
    }

    const periodData = period[0].manual_entry_periods;
    const periodString = `${String(periodData.month).padStart(2, '0')}/${periodData.year}`;

    // 2. Buscar o formulário associado ao período
    const form = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.periodId, periodId))
      .limit(1);

    if (!form || form.length === 0) {
      throw new Error("Formulário não encontrado para o período");
    }

    const formId = form[0].id;

    // 3. Buscar TODOS os campos do formulário
    const allFields = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.formId, formId));

    // 4. Buscar TODOS os valores de campos
    const fieldIds = allFields.map(f => f.id);
    const allValues = fieldIds.length > 0 
      ? await db
          .select()
          .from(manualFieldValues)
          .where(inArray(manualFieldValues.fieldId, fieldIds))
      : [];

    // 5. Criar mapa de valores por fieldId
    const valueMap = new Map<string, string>();
    allValues.forEach(v => {
      valueMap.set(v.fieldId, v.value);
    });

    // 6. Computar Balanço usando o helper dinâmico
    return await this.computeBalanceSheetFromManualDataDynamic(allFields, valueMap, periodString, tenantId);
  }

  // Helper privado: calcula SOMA de múltiplos Balanços (não média!)
  private calculateSumBalanceSheet(balances: any[]): any {
    if (balances.length === 0) {
      throw new Error("Nenhum balanço fornecido para calcular soma");
    }

    if (balances.length === 1) {
      return balances[0];
    }

    const count = balances.length;

    // Calcular SOMA para todos os valores numéricos
    const sum = (field: string, ...path: string[]) => {
      return balances.reduce((total, bal) => {
        let value = bal;
        for (const key of [field, ...path]) {
          value = value?.[key];
          if (value === undefined || value === null) return total;
        }
        return total + (typeof value === 'number' ? value : 0);
      }, 0);
    };

    // Calcular totais para validação
    const totalAtivo = sum('ativo', 'total');
    const totalPassivo = sum('totalPassivo');
    const patrimonioLiquido = sum('patrimonioLiquido');
    
    // Validação: Total Ativo === Total Passivo
    const difference = Math.abs(totalAtivo - totalPassivo);
    const isBalanced = difference < 0.01;

    return {
      periodo: `Soma últimos ${count} meses`,
      ativo: {
        circulante: {
          disponivel: {
            caixa: sum('ativo', 'circulante', 'disponivel', 'caixa'),
            bancos: {
              bradesco: sum('ativo', 'circulante', 'disponivel', 'bancos', 'bradesco'),
              itau: sum('ativo', 'circulante', 'disponivel', 'bancos', 'itau'),
              outros: sum('ativo', 'circulante', 'disponivel', 'bancos', 'outros'),
              total: sum('ativo', 'circulante', 'disponivel', 'bancos', 'total')
            },
            aplicacoes: sum('ativo', 'circulante', 'disponivel', 'aplicacoes'),
            total: sum('ativo', 'circulante', 'disponivel', 'total')
          },
          contasReceber: sum('ativo', 'circulante', 'contasReceber'),
          estoques: {
            produtoAcabado: sum('ativo', 'circulante', 'estoques', 'produtoAcabado'),
            materiaPrima: sum('ativo', 'circulante', 'estoques', 'materiaPrima'),
            produtoElaboracao: sum('ativo', 'circulante', 'estoques', 'produtoElaboracao'),
            mercadorias: sum('ativo', 'circulante', 'estoques', 'mercadorias'),
            total: sum('ativo', 'circulante', 'estoques', 'total')
          },
          total: sum('ativo', 'circulante', 'total')
        },
        naoCirculante: {
          exigivelLongoPrazo: 0, // Sempre 0 no MVP
          imobilizado: {
            imoveis: sum('ativo', 'naoCirculante', 'imobilizado', 'imoveis'),
            veiculos: sum('ativo', 'naoCirculante', 'imobilizado', 'veiculos'),
            maquinas: sum('ativo', 'naoCirculante', 'imobilizado', 'maquinas'),
            moveis: sum('ativo', 'naoCirculante', 'imobilizado', 'moveis'),
            equipamentosTI: sum('ativo', 'naoCirculante', 'imobilizado', 'equipamentosTI'),
            depreciacaoAcumulada: sum('ativo', 'naoCirculante', 'imobilizado', 'depreciacaoAcumulada'),
            total: sum('ativo', 'naoCirculante', 'imobilizado', 'total')
          },
          total: sum('ativo', 'naoCirculante', 'total')
        },
        total: totalAtivo
      },
      passivo: {
        circulante: {
          fornecedores: sum('passivo', 'circulante', 'fornecedores'),
          impostos: 0, // Campo não existe
          financiamentos: sum('passivo', 'circulante', 'financiamentos'),
          outros: 0, // Campo não existe
          total: sum('passivo', 'circulante', 'total')
        },
        naoCirculante: {
          fornecedores: sum('passivo', 'naoCirculante', 'fornecedores'),
          impostos: 0, // Campo não existe
          financiamentos: 0, // Campo não existe
          outros: 0, // Campo não existe
          total: sum('passivo', 'naoCirculante', 'total')
        },
        total: sum('passivo', 'total')
      },
      patrimonioLiquido: patrimonioLiquido,
      totalPassivo: totalPassivo,
      isBalanced: isBalanced,
      difference: difference
    };
  }

  async getBalanceSheetComparatives(
    branchId: string,
    periodId: string,
    tenantId: string,
    comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'
  ): Promise<any> {
    // 1. Resolver períodos para comparação
    const periodIds = await this.resolveComparisonPeriods(
      branchId,
      periodId,
      tenantId,
      comparisonType
    );

    if (periodIds.length === 0) {
      throw new Error("Nenhum período encontrado para comparação");
    }

    // 2. Buscar dados de cada período
    const balances: any[] = [];

    for (const pId of periodIds) {
      try {
        // Buscar formulário do período
        const form = await db
          .select()
          .from(manualForms)
          .where(eq(manualForms.periodId, pId))
          .limit(1);

        if (!form || form.length === 0) {
          console.warn(`Formulário não encontrado para período ${pId}, pulando...`);
          continue;
        }

        const formId = form[0].id;

        // Buscar campos e valores
        const allFields = await db
          .select()
          .from(manualFields)
          .where(eq(manualFields.formId, formId));

        const fieldIds = allFields.map(f => f.id);
        const allValues = fieldIds.length > 0 
          ? await db
              .select()
              .from(manualFieldValues)
              .where(inArray(manualFieldValues.fieldId, fieldIds))
          : [];

        // Criar mapa de valores
        const valueMap = new Map<string, string>();
        allValues.forEach(v => {
          valueMap.set(v.fieldId, v.value);
        });

        // Buscar info do período para string
        const periodInfo = await db
          .select()
          .from(manualEntryPeriods)
          .where(eq(manualEntryPeriods.id, pId))
          .limit(1);

        const periodString = periodInfo && periodInfo.length > 0
          ? `${String(periodInfo[0].month).padStart(2, '0')}/${periodInfo[0].year}`
          : 'Unknown';

        // Computar balanço usando helper dinâmico
        const balance = await this.computeBalanceSheetFromManualDataDynamic(allFields, valueMap, periodString, tenantId);
        balances.push(balance);
      } catch (error) {
        console.error(`Erro ao processar período ${pId}:`, error);
        continue;
      }
    }

    if (balances.length === 0) {
      throw new Error("Nenhum balanço válido encontrado para comparação");
    }

    // 3. Calcular SOMA (não média!) dos balanços
    return this.calculateSumBalanceSheet(balances);
  }

  // === MAPEAMENTOS DE SEMANTIC KEYS ===

  /**
   * Busca mapeamentos do Balanço Patrimonial
   * Se tenantId for null, busca mapeamento default
   * Se tenantId for fornecido, busca mapeamento customizado do tenant (ou default se não existir)
   */
  async getBalanceSheetMappings(tenantId: string | null): Promise<any[]> {
    const condition = tenantId === null
      ? sql`${balanceSheetFieldMapping.tenantId} IS NULL`
      : eq(balanceSheetFieldMapping.tenantId, tenantId);

    const mappings = await db
      .select()
      .from(balanceSheetFieldMapping)
      .where(condition)
      .orderBy(balanceSheetFieldMapping.displayOrder);

    return mappings;
  }

  /**
   * Busca mapeamentos do DRE
   * Se tenantId for null, busca mapeamento default
   * Se tenantId for fornecido, busca mapeamento customizado do tenant (ou default se não existir)
   */
  async getDreMappings(tenantId: string | null): Promise<any[]> {
    const condition = tenantId === null
      ? sql`${dreFieldMapping.tenantId} IS NULL`
      : eq(dreFieldMapping.tenantId, tenantId);

    const mappings = await db
      .select()
      .from(dreFieldMapping)
      .where(condition)
      .orderBy(dreFieldMapping.displayOrder);

    return mappings;
  }

  /**
   * Busca mapeamentos do Fluxo de Caixa
   * Se tenantId for null, busca mapeamento default
   * Se tenantId for fornecido, busca mapeamento customizado do tenant (ou default se não existir)
   */
  async getCashFlowMappings(tenantId: string | null): Promise<any[]> {
    const condition = tenantId === null
      ? sql`${cashFlowFieldMapping.tenantId} IS NULL`
      : eq(cashFlowFieldMapping.tenantId, tenantId);

    const mappings = await db
      .select()
      .from(cashFlowFieldMapping)
      .where(condition)
      .orderBy(cashFlowFieldMapping.displayOrder);

    return mappings;
  }

  /**
   * Computa Fluxo de Caixa a partir dos dados manuais usando mapeamentos dinâmicos
   */
  private async computeCashFlowFromManualData(
    allFields: ManualField[],
    valueMap: Map<string, string>,
    periodString: string,
    tenantId: string
  ): Promise<any> {
    // Buscar mapeamentos (tenant-specific ou default)
    let mappings = await this.getCashFlowMappings(tenantId);
    
    // Se não houver mapeamento customizado, usar default
    if (mappings.length === 0) {
      mappings = await this.getCashFlowMappings(null);
    }

    // Calcular valores para cada linha do fluxo de caixa
    const lineValues: Record<string, number> = {};
    
    for (const mapping of mappings) {
      const value = this.sumSemanticKeys(
        mapping.semanticKeys,
        allFields,
        valueMap,
        mapping.aggregationType
      );
      lineValues[mapping.cashFlowLineCode] = value;
    }

    // Obter saldo inicial de caixa (da aba CAIXA_BANCOS)
    const saldoInicial = lineValues['0.0'] || 0;

    // Entradas de Caixa (RECEBIMENTOS)
    const recebimentosClientes = lineValues['1.1'] || 0;
    const recebimentosVista = lineValues['1.2'] || 0;
    const emprestimosRecebidos = lineValues['1.3'] || 0;
    const outrasEntradas = lineValues['1.4'] || 0;
    const totalEntradas = recebimentosClientes + recebimentosVista + emprestimosRecebidos + outrasEntradas;

    // Saídas de Caixa (PAGAMENTOS)
    const pagamentosFornecedores = lineValues['2.1'] || 0;
    const pagamentosSalarios = lineValues['2.2'] || 0;
    const pagamentosImpostos = lineValues['2.3'] || 0;
    const pagamentosDespesas = lineValues['2.4'] || 0;
    const pagamentosEmprestimos = lineValues['2.5'] || 0;
    const outrasSaidas = lineValues['2.6'] || 0;
    const totalSaidas = pagamentosFornecedores + pagamentosSalarios + pagamentosImpostos + 
                        pagamentosDespesas + pagamentosEmprestimos + outrasSaidas;

    // Saldo Final
    const variacaoCaixa = totalEntradas - totalSaidas;
    const saldoFinal = saldoInicial + variacaoCaixa;

    return {
      periodo: periodString,
      saldoInicial,
      entradas: {
        recebimentosClientes,
        recebimentosVista,
        emprestimosRecebidos,
        outrasEntradas,
        total: totalEntradas
      },
      saidas: {
        pagamentosFornecedores,
        pagamentosSalarios,
        pagamentosImpostos,
        pagamentosDespesas,
        pagamentosEmprestimos,
        outrasSaidas,
        total: totalSaidas
      },
      variacaoCaixa,
      saldoFinal
    };
  }

  /**
   * Busca dados do Fluxo de Caixa para um período específico
   */
  async getCashFlowData(periodId: string, tenantId: string): Promise<any> {
    // 1. Buscar o período e validar tenant
    const period = await db
      .select()
      .from(manualEntryPeriods)
      .innerJoin(branches, eq(manualEntryPeriods.branchId, branches.id))
      .where(and(
        eq(manualEntryPeriods.id, periodId),
        eq(branches.tenantId, tenantId)
      ))
      .limit(1);

    if (!period || period.length === 0) {
      throw new Error("Período não encontrado ou não pertence ao tenant");
    }

    const periodData = period[0].manual_entry_periods;
    const periodString = `${String(periodData.month).padStart(2, '0')}/${periodData.year}`;

    // 2. Buscar o formulário associado ao período
    const form = await db
      .select()
      .from(manualForms)
      .where(eq(manualForms.periodId, periodId))
      .limit(1);

    if (!form || form.length === 0) {
      throw new Error("Formulário não encontrado para o período");
    }

    const formId = form[0].id;

    // 3. Buscar TODOS os campos do formulário
    const allFields = await db
      .select()
      .from(manualFields)
      .where(eq(manualFields.formId, formId));

    // 4. Buscar TODOS os valores de campos
    const fieldIds = allFields.map(f => f.id);
    const allValues = fieldIds.length > 0 
      ? await db
          .select()
          .from(manualFieldValues)
          .where(inArray(manualFieldValues.fieldId, fieldIds))
      : [];

    // 5. Criar mapa de valores por fieldId
    const valueMap = new Map<string, string>();
    allValues.forEach(v => {
      valueMap.set(v.fieldId, v.value);
    });

    // 6. Computar Fluxo de Caixa usando o helper dinâmico
    return await this.computeCashFlowFromManualData(allFields, valueMap, periodString, tenantId);
  }
}

// Para compatibilidade com MemStorage durante desenvolvimento
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tenants: Map<string, Tenant>;
  private sessions: Map<string, Session>;
  private passwordResetTokens: Map<string, {userId: string, expiresAt: Date, used: boolean}>;
  private financialPeriods: Map<string, FinancialPeriodType>;
  private financialDocuments: Map<string, FinancialDocument>;
  private dreAccounts: Map<string, DreAccount>;
  private balanceSheetAccounts: Map<string, BalanceSheetAccount>;
  private cashFlowAccounts: Map<string, CashFlowAccount>;
  private costCenters: Map<string, CostCenter>;
  private costCenterExpenses: Map<string, CostCenterExpense>;

  constructor() {
    this.users = new Map();
    this.tenants = new Map();
    this.sessions = new Map();
    this.passwordResetTokens = new Map();
    this.financialPeriods = new Map();
    this.financialDocuments = new Map();
    this.dreAccounts = new Map();
    this.balanceSheetAccounts = new Map();
    this.cashFlowAccounts = new Map();
    this.costCenters = new Map();
    this.costCenterExpenses = new Map();
  }

  // === VALIDAÇÃO DE SEGURANÇA ===
  
  /**
   * Valida se o role é permitido
   * Lança erro se role inválido for fornecido
   */
  private validateUserRole(role: string): UserRole {
    const result = userRoleSchema.safeParse(role);
    if (!result.success) {
      throw new Error(`Role inválido: ${role}. Roles permitidos: ${USER_ROLES.join(', ')}`);
    }
    return result.data;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Validar role antes de prosseguir
    const validRole = this.validateUserRole(insertUser.role || "user");
    
    const id = randomUUID();
    const hashedPassword = await this.hashPassword(insertUser.password);
    
    const user: User = {
      id,
      email: insertUser.email,
      password: hashedPassword,
      name: insertUser.name,
      role: validRole,
      tenantId: insertUser.tenantId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    // Validar role se estiver sendo atualizado (verificar presença da chave, não truthiness)
    let processedUpdates = { ...updates };
    if ('role' in updates && updates.role !== undefined) {
      processedUpdates.role = this.validateUserRole(updates.role);
    }
    
    const updatedUser = { ...user, ...processedUpdates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getTenant(id: string): Promise<Tenant | undefined> {
    return this.tenants.get(id);
  }

  async getTenantByUser(userId: string): Promise<Tenant | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    return this.tenants.get(user.tenantId);
  }

  async createTenant(insertTenant: InsertTenant): Promise<Tenant> {
    const id = randomUUID();
    const tenant: Tenant = {
      id,
      name: insertTenant.name,
      cnpj: insertTenant.cnpj || null,
      industry: insertTenant.industry,
      size: insertTenant.size,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.tenants.set(id, tenant);
    return tenant;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      ...insertSession,
      createdAt: new Date(),
    };
    
    this.sessions.set(id, session);
    return session;
  }

  async getSession(sessionId: string): Promise<Session | undefined> {
    const session = this.sessions.get(sessionId);
    if (!session || session.expiresAt < new Date()) {
      return undefined;
    }
    return session;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    Array.from(this.sessions.entries())
      .filter(([_, session]) => session.userId === userId)
      .forEach(([id, _]) => this.sessions.delete(id));
  }

  async hashPassword(password: string): Promise<string> {
    const bcrypt = await import("bcrypt");
    return bcrypt.hash(password, 12);
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    const bcrypt = await import("bcrypt");
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async updateUserPassword(userId: string, newPasswordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.password = newPasswordHash;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  // === PASSWORD RESET ===
  
  async createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    this.passwordResetTokens.set(token, {
      userId,
      expiresAt,
      used: false,
    });
  }

  async getPasswordResetToken(token: string): Promise<{userId: string, expiresAt: Date, used: boolean} | undefined> {
    return this.passwordResetTokens.get(token);
  }

  async markPasswordResetTokenAsUsed(token: string): Promise<void> {
    const tokenData = this.passwordResetTokens.get(token);
    if (tokenData) {
      tokenData.used = true;
      this.passwordResetTokens.set(token, tokenData);
    }
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    this.passwordResetTokens.delete(token);
  }

  // === MULTI-TENANT MELHORADO ===
  
  async createTenantWithUser(
    tenantData: InsertTenant, 
    userData: Omit<InsertUser, 'tenantId'>
  ): Promise<{tenant: Tenant, user: User}> {
    // Em memória não há transações reais, mas simula comportamento atômico
    try {
      const tenant = await this.createTenant(tenantData);
      const user = await this.createUser({
        ...userData,
        tenantId: tenant.id,
        role: "admin" // SEMPRE admin para primeiro usuário - não aceita role do cliente
      });
      return { tenant, user };
    } catch (error) {
      throw new Error("Falha ao criar tenant e usuário");
    }
  }

  async getUsersInTenant(tenantId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(
      user => user.tenantId === tenantId
    );
  }

  async cleanExpiredSessions(): Promise<number> {
    const now = new Date();
    const expiredSessions = Array.from(this.sessions.entries())
      .filter(([_, session]) => session.expiresAt < now);
    
    expiredSessions.forEach(([id, _]) => this.sessions.delete(id));
    return expiredSessions.length;
  }

  // === DADOS FINANCEIROS ===

  // Períodos Financeiros
  async createFinancialPeriod(period: InsertFinancialPeriod): Promise<FinancialPeriodType> {
    const id = randomUUID();
    const financialPeriod: FinancialPeriodType = {
      id,
      ...period,
      isActive: period.isActive ?? true,
      month: period.month ?? null,
      quarter: period.quarter ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.financialPeriods.set(id, financialPeriod);
    return financialPeriod;
  }

  async getFinancialPeriod(id: string, tenantId: string): Promise<FinancialPeriodType | undefined> {
    const period = this.financialPeriods.get(id);
    return period?.tenantId === tenantId ? period : undefined;
  }

  async getFinancialPeriodsForTenant(tenantId: string): Promise<FinancialPeriodType[]> {
    return Array.from(this.financialPeriods.values()).filter(
      period => period.tenantId === tenantId
    );
  }

  async updateFinancialPeriod(id: string, tenantId: string, updates: Partial<FinancialPeriodType>): Promise<FinancialPeriodType | undefined> {
    const period = this.financialPeriods.get(id);
    if (!period || period.tenantId !== tenantId) return undefined;
    
    const updatedPeriod = { ...period, ...updates, updatedAt: new Date() };
    this.financialPeriods.set(id, updatedPeriod);
    return updatedPeriod;
  }

  async deleteFinancialPeriod(id: string, tenantId: string): Promise<void> {
    const period = this.financialPeriods.get(id);
    if (period?.tenantId === tenantId) {
      this.financialPeriods.delete(id);
    }
  }

  // Documentos Financeiros
  async createFinancialDocument(document: InsertFinancialDocument): Promise<FinancialDocument> {
    const id = randomUUID();
    const financialDocument: FinancialDocument = {
      id,
      ...document,
      status: "PENDING",
      aiExtractedData: null,
      processingError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.financialDocuments.set(id, financialDocument);
    return financialDocument;
  }

  async getFinancialDocument(id: string, tenantId: string): Promise<FinancialDocument | undefined> {
    const doc = this.financialDocuments.get(id);
    return doc?.tenantId === tenantId ? doc : undefined;
  }

  async getFinancialDocumentsForTenant(tenantId: string): Promise<FinancialDocument[]> {
    return Array.from(this.financialDocuments.values()).filter(
      doc => doc.tenantId === tenantId
    );
  }

  async updateFinancialDocument(id: string, tenantId: string, updates: Partial<FinancialDocument>): Promise<FinancialDocument | undefined> {
    const document = this.financialDocuments.get(id);
    if (!document || document.tenantId !== tenantId) return undefined;
    
    const updatedDocument = { ...document, ...updates, updatedAt: new Date() };
    this.financialDocuments.set(id, updatedDocument);
    return updatedDocument;
  }

  async deleteFinancialDocument(id: string, tenantId: string): Promise<void> {
    const document = this.financialDocuments.get(id);
    if (document?.tenantId === tenantId) {
      this.financialDocuments.delete(id);
    }
  }

  // DRE (Demonstração do Resultado do Exercício)
  async createDreAccount(dre: InsertDreAccount): Promise<DreAccount> {
    const id = randomUUID();
    const dreAccount: DreAccount = {
      id,
      tenantId: dre.tenantId,
      periodId: dre.periodId,
      documentId: dre.documentId ?? null,
      receitaBruta: dre.receitaBruta ?? "0",
      impostosSobreVendas: dre.impostosSobreVendas ?? "0",
      receitaLiquida: dre.receitaLiquida ?? "0",
      custoProdutosVendidos: dre.custoProdutosVendidos ?? "0",
      lucroBruto: dre.lucroBruto ?? "0",
      despesasVendas: dre.despesasVendas ?? "0",
      despesasAdministrativas: dre.despesasAdministrativas ?? "0",
      despesasFinanceiras: dre.despesasFinanceiras ?? "0",
      receitasFinanceiras: dre.receitasFinanceiras ?? "0",
      resultadoOperacional: dre.resultadoOperacional ?? "0",
      impostoRenda: dre.impostoRenda ?? "0",
      lucroLiquido: dre.lucroLiquido ?? "0",
      isManualEntry: dre.isManualEntry ?? false,
      notes: dre.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.dreAccounts.set(id, dreAccount);
    return dreAccount;
  }

  async getDreAccount(id: string, tenantId: string): Promise<DreAccount | undefined> {
    const dre = this.dreAccounts.get(id);
    return dre?.tenantId === tenantId ? dre : undefined;
  }

  async getDreAccountsForTenant(tenantId: string): Promise<DreAccount[]> {
    return Array.from(this.dreAccounts.values()).filter(
      dre => dre.tenantId === tenantId
    );
  }

  async getDreAccountsForPeriod(periodId: string, tenantId: string): Promise<DreAccount[]> {
    return Array.from(this.dreAccounts.values()).filter(
      dre => dre.periodId === periodId && dre.tenantId === tenantId
    );
  }

  async updateDreAccount(id: string, tenantId: string, updates: Partial<DreAccount>): Promise<DreAccount | undefined> {
    const dre = this.dreAccounts.get(id);
    if (!dre || dre.tenantId !== tenantId) return undefined;
    
    const updatedDre = { ...dre, ...updates, updatedAt: new Date() };
    this.dreAccounts.set(id, updatedDre);
    return updatedDre;
  }

  async deleteDreAccount(id: string, tenantId: string): Promise<void> {
    const dre = this.dreAccounts.get(id);
    if (dre?.tenantId === tenantId) {
      this.dreAccounts.delete(id);
    }
  }

  // Balanço Patrimonial
  async createBalanceSheetAccount(balance: InsertBalanceSheetAccount): Promise<BalanceSheetAccount> {
    const id = randomUUID();
    const balanceSheet: BalanceSheetAccount = {
      id,
      tenantId: balance.tenantId,
      periodId: balance.periodId,
      documentId: balance.documentId ?? null,
      caixaEquivalentes: balance.caixaEquivalentes ?? "0",
      contasReceber: balance.contasReceber ?? "0",
      estoques: balance.estoques ?? "0",
      outrosAtivosCirculantes: balance.outrosAtivosCirculantes ?? "0",
      imobilizado: balance.imobilizado ?? "0",
      intangivel: balance.intangivel ?? "0",
      outrosAtivosNaoCirculantes: balance.outrosAtivosNaoCirculantes ?? "0",
      contasPagar: balance.contasPagar ?? "0",
      emprestimosFinanciamentos: balance.emprestimosFinanciamentos ?? "0",
      obrigacoesTrabalhistas: balance.obrigacoesTrabalhistas ?? "0",
      obrigacoesTributarias: balance.obrigacoesTributarias ?? "0",
      emprestimosLongoPrazo: balance.emprestimosLongoPrazo ?? "0",
      outrosPassivosNaoCirculantes: balance.outrosPassivosNaoCirculantes ?? "0",
      capitalSocial: balance.capitalSocial ?? "0",
      reservas: balance.reservas ?? "0",
      lucrosAcumulados: balance.lucrosAcumulados ?? "0",
      isManualEntry: balance.isManualEntry ?? false,
      notes: balance.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.balanceSheetAccounts.set(id, balanceSheet);
    return balanceSheet;
  }

  async getBalanceSheetAccount(id: string, tenantId: string): Promise<BalanceSheetAccount | undefined> {
    const balance = this.balanceSheetAccounts.get(id);
    return balance?.tenantId === tenantId ? balance : undefined;
  }

  async getBalanceSheetAccountsForTenant(tenantId: string): Promise<BalanceSheetAccount[]> {
    return Array.from(this.balanceSheetAccounts.values()).filter(
      balance => balance.tenantId === tenantId
    );
  }

  async getBalanceSheetAccountsForPeriod(periodId: string, tenantId: string): Promise<BalanceSheetAccount[]> {
    return Array.from(this.balanceSheetAccounts.values()).filter(
      balance => balance.periodId === periodId && balance.tenantId === tenantId
    );
  }

  async updateBalanceSheetAccount(id: string, tenantId: string, updates: Partial<BalanceSheetAccount>): Promise<BalanceSheetAccount | undefined> {
    const balance = this.balanceSheetAccounts.get(id);
    if (!balance || balance.tenantId !== tenantId) return undefined;
    
    const updatedBalance = { ...balance, ...updates, updatedAt: new Date() };
    this.balanceSheetAccounts.set(id, updatedBalance);
    return updatedBalance;
  }

  async deleteBalanceSheetAccount(id: string, tenantId: string): Promise<void> {
    const balance = this.balanceSheetAccounts.get(id);
    if (balance?.tenantId === tenantId) {
      this.balanceSheetAccounts.delete(id);
    }
  }

  // Fluxo de Caixa
  async createCashFlowAccount(cashFlow: InsertCashFlowAccount): Promise<CashFlowAccount> {
    const id = randomUUID();
    const cashFlowAccount: CashFlowAccount = {
      id,
      tenantId: cashFlow.tenantId,
      periodId: cashFlow.periodId,
      documentId: cashFlow.documentId ?? null,
      recebimentoClientes: cashFlow.recebimentoClientes ?? "0",
      pagamentoFornecedores: cashFlow.pagamentoFornecedores ?? "0",
      pagamentoSalarios: cashFlow.pagamentoSalarios ?? "0",
      pagamentoImpostos: cashFlow.pagamentoImpostos ?? "0",
      outrasReceitasOperacionais: cashFlow.outrasReceitasOperacionais ?? "0",
      outrasDespesasOperacionais: cashFlow.outrasDespesasOperacionais ?? "0",
      aquisicaoAtivos: cashFlow.aquisicaoAtivos ?? "0",
      vendaAtivos: cashFlow.vendaAtivos ?? "0",
      investimentosFinanceiros: cashFlow.investimentosFinanceiros ?? "0",
      captacaoEmprestimos: cashFlow.captacaoEmprestimos ?? "0",
      pagamentoEmprestimos: cashFlow.pagamentoEmprestimos ?? "0",
      aporteCapital: cashFlow.aporteCapital ?? "0",
      distribuicaoLucros: cashFlow.distribuicaoLucros ?? "0",
      saldoInicialCaixa: cashFlow.saldoInicialCaixa ?? "0",
      saldoFinalCaixa: cashFlow.saldoFinalCaixa ?? "0",
      variacaoLiquida: cashFlow.variacaoLiquida ?? "0",
      flowType: cashFlow.flowType ?? "DIRECT",
      isManualEntry: cashFlow.isManualEntry ?? false,
      notes: cashFlow.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.cashFlowAccounts.set(id, cashFlowAccount);
    return cashFlowAccount;
  }

  async getCashFlowAccount(id: string, tenantId: string): Promise<CashFlowAccount | undefined> {
    const cashFlow = this.cashFlowAccounts.get(id);
    return cashFlow?.tenantId === tenantId ? cashFlow : undefined;
  }

  async getCashFlowAccountsForTenant(tenantId: string): Promise<CashFlowAccount[]> {
    return Array.from(this.cashFlowAccounts.values()).filter(
      flow => flow.tenantId === tenantId
    );
  }

  async getCashFlowAccountsForPeriod(periodId: string, tenantId: string): Promise<CashFlowAccount[]> {
    return Array.from(this.cashFlowAccounts.values()).filter(
      flow => flow.periodId === periodId && flow.tenantId === tenantId
    );
  }

  async updateCashFlowAccount(id: string, tenantId: string, updates: Partial<CashFlowAccount>): Promise<CashFlowAccount | undefined> {
    const flow = this.cashFlowAccounts.get(id);
    if (!flow || flow.tenantId !== tenantId) return undefined;
    
    const updatedFlow = { ...flow, ...updates, updatedAt: new Date() };
    this.cashFlowAccounts.set(id, updatedFlow);
    return updatedFlow;
  }

  async deleteCashFlowAccount(id: string, tenantId: string): Promise<void> {
    const flow = this.cashFlowAccounts.get(id);
    if (flow?.tenantId === tenantId) {
      this.cashFlowAccounts.delete(id);
    }
  }

  // Centro de Custos
  async createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter> {
    const id = randomUUID();
    const center: CostCenter = {
      id,
      ...costCenter,
      isActive: costCenter.isActive ?? true,
      description: costCenter.description ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.costCenters.set(id, center);
    return center;
  }

  async getCostCenter(id: string, tenantId: string): Promise<CostCenter | undefined> {
    const costCenter = this.costCenters.get(id);
    return costCenter?.tenantId === tenantId ? costCenter : undefined;
  }

  async getCostCentersForTenant(tenantId: string): Promise<CostCenter[]> {
    return Array.from(this.costCenters.values()).filter(
      center => center.tenantId === tenantId
    );
  }

  async updateCostCenter(id: string, tenantId: string, updates: Partial<CostCenter>): Promise<CostCenter | undefined> {
    const center = this.costCenters.get(id);
    if (!center || center.tenantId !== tenantId) return undefined;
    
    const updatedCenter = { ...center, ...updates, updatedAt: new Date() };
    this.costCenters.set(id, updatedCenter);
    return updatedCenter;
  }

  async deleteCostCenter(id: string, tenantId: string): Promise<void> {
    const center = this.costCenters.get(id);
    if (center?.tenantId === tenantId) {
      this.costCenters.delete(id);
    }
  }

  // Despesas por Centro de Custo
  async createCostCenterExpense(expense: InsertCostCenterExpense): Promise<CostCenterExpense> {
    const id = randomUUID();
    const costExpense: CostCenterExpense = {
      id,
      tenantId: expense.tenantId,
      costCenterId: expense.costCenterId,
      periodId: expense.periodId,
      documentId: expense.documentId ?? null,
      custosDirectos: expense.custosDirectos ?? "0",
      custosIndiretos: expense.custosIndiretos ?? "0",
      despesasAdministrativas: expense.despesasAdministrativas ?? "0",
      despesasComerciais: expense.despesasComerciais ?? "0",
      despesasFinanceiras: expense.despesasFinanceiras ?? "0",
      salarios: expense.salarios ?? "0",
      beneficios: expense.beneficios ?? "0",
      aluguel: expense.aluguel ?? "0",
      utilidades: expense.utilidades ?? "0",
      marketing: expense.marketing ?? "0",
      tecnologia: expense.tecnologia ?? "0",
      outros: expense.outros ?? "0",
      isManualEntry: expense.isManualEntry ?? false,
      notes: expense.notes ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.costCenterExpenses.set(id, costExpense);
    return costExpense;
  }

  async getCostCenterExpense(id: string, tenantId: string): Promise<CostCenterExpense | undefined> {
    const expense = this.costCenterExpenses.get(id);
    return expense?.tenantId === tenantId ? expense : undefined;
  }

  async getCostCenterExpensesForTenant(tenantId: string): Promise<CostCenterExpense[]> {
    return Array.from(this.costCenterExpenses.values()).filter(
      expense => expense.tenantId === tenantId
    );
  }

  async getCostCenterExpensesForPeriod(periodId: string, tenantId: string): Promise<CostCenterExpense[]> {
    return Array.from(this.costCenterExpenses.values()).filter(
      expense => expense.periodId === periodId && expense.tenantId === tenantId
    );
  }

  async getCostCenterExpensesForCostCenter(costCenterId: string, tenantId: string): Promise<CostCenterExpense[]> {
    return Array.from(this.costCenterExpenses.values()).filter(
      expense => expense.costCenterId === costCenterId && expense.tenantId === tenantId
    );
  }

  async updateCostCenterExpense(id: string, tenantId: string, updates: Partial<CostCenterExpense>): Promise<CostCenterExpense | undefined> {
    const expense = this.costCenterExpenses.get(id);
    if (!expense || expense.tenantId !== tenantId) return undefined;
    
    const updatedExpense = { ...expense, ...updates, updatedAt: new Date() };
    this.costCenterExpenses.set(id, updatedExpense);
    return updatedExpense;
  }

  async deleteCostCenterExpense(id: string, tenantId: string): Promise<void> {
    const expense = this.costCenterExpenses.get(id);
    if (expense?.tenantId === tenantId) {
      this.costCenterExpenses.delete(id);
    }
  }

  // === SISTEMA DE ENTRADA MANUAL (STUBS - NÃO IMPLEMENTADO) ===
  async createBranch(branch: InsertBranch): Promise<Branch> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getBranchesByTenant(tenantId: string): Promise<Branch[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getBranch(id: string, tenantId: string): Promise<Branch | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async updateBranch(id: string, tenantId: string, updates: Partial<Branch>): Promise<Branch | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async createManualPeriod(period: InsertManualEntryPeriod): Promise<ManualEntryPeriod> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualPeriodsByBranch(branchId: string, tenantId: string): Promise<ManualEntryPeriod[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualPeriod(id: string, tenantId: string): Promise<ManualEntryPeriod | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async createManualForm(form: InsertManualForm): Promise<ManualForm> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualFormByPeriod(periodId: string, tenantId: string): Promise<ManualForm | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async updateManualFormStatus(formId: string, tenantId: string, status: string, userId?: string): Promise<ManualForm | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async createManualField(field: InsertManualField): Promise<ManualField> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualFieldsByForm(formId: string, tenantId: string): Promise<ManualField[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualFieldsByTab(formId: string, tabName: string, tenantId: string): Promise<ManualField[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async updateManualFieldLabel(fieldId: string, tenantId: string, newLabel: string): Promise<ManualField | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async deleteManualField(fieldId: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async saveManualFieldValue(value: InsertManualFieldValue): Promise<ManualFieldValue> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualFieldValues(fieldId: string, tenantId: string, periodId?: string): Promise<ManualFieldValue[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async deleteManualFieldValues(fieldId: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async attachManualFile(file: InsertManualFieldFile): Promise<ManualFieldFile> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualFieldFiles(fieldId: string, tenantId: string): Promise<ManualFieldFile[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async deleteManualFile(fileId: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async saveManualTableRow(row: InsertManualTableRow): Promise<ManualTableRow> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async getManualTableRows(fieldId: string, tenantId: string): Promise<ManualTableRow[]> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  async deleteManualTableRow(rowId: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }
  
  // === TEMPLATES ===
  async createTemplate(template: InsertTemplate): Promise<Template> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async getTemplates(tenantId: string): Promise<Template[]> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async getTemplate(id: string, tenantId: string): Promise<Template | undefined> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async updateTemplate(id: string, tenantId: string, updates: { name?: string; sector?: string; description?: string | null }): Promise<Template | undefined> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async deleteTemplate(id: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async updateTemplateFieldsCount(templateId: string, count: number): Promise<void> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async createTemplateField(field: InsertTemplateField): Promise<TemplateField> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async getTemplateFields(templateId: string, tenantId: string): Promise<TemplateField[]> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async updateTemplateField(fieldId: string, templateId: string, tenantId: string, updates: { label?: string; fieldType?: string; tab?: string | null }): Promise<TemplateField | undefined> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  async deleteTemplateField(fieldId: string, templateId: string, tenantId: string): Promise<void> {
    throw new Error("MemStorage não suporta templates - use DatabaseStorage");
  }
  
  async getManualFieldById(fieldId: string, tenantId: string): Promise<ManualField | undefined> {
    throw new Error("MemStorage não suporta entrada manual - use DatabaseStorage");
  }

  async getDREData(periodId: string, tenantId: string): Promise<any> {
    throw new Error("MemStorage não suporta relatórios - use DatabaseStorage");
  }

  async getDREComparatives(branchId: string, periodId: string, tenantId: string, comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'): Promise<any> {
    throw new Error("MemStorage não suporta relatórios comparativos - use DatabaseStorage");
  }

  async getBalanceSheetData(periodId: string, tenantId: string): Promise<any> {
    throw new Error("MemStorage não suporta relatórios - use DatabaseStorage");
  }

  async getBalanceSheetComparatives(branchId: string, periodId: string, tenantId: string, comparisonType: 'avg12m' | 'avg6m' | 'avg3m' | 'prev_month' | 'same_month_last_year'): Promise<any> {
    throw new Error("MemStorage não suporta relatórios comparativos - use DatabaseStorage");
  }

  async getBalanceSheetMappings(tenantId: string | null): Promise<any[]> {
    throw new Error("MemStorage não suporta mapeamentos - use DatabaseStorage");
  }

  async getDreMappings(tenantId: string | null): Promise<any[]> {
    throw new Error("MemStorage não suporta mapeamentos - use DatabaseStorage");
  }
}

// Usar DatabaseStorage por padrão, MemStorage apenas para testes
export const storage = new DatabaseStorage();