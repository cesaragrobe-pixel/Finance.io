import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertTenantSchema, 
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  insertBranchSchema,
  insertManualEntryPeriodSchema,
  insertManualFormSchema,
  insertManualFieldSchema,
  insertManualFieldValueSchema,
  insertManualFieldFileSchema,
  insertManualTableRowSchema,
  insertTemplateSchema,
  insertTemplateFieldSchema,
  dreComparisonTypeSchema,
  type User,
  type Tenant,
  type Session,
  type Branch,
  type ManualEntryPeriod,
  type ManualForm,
  type ManualField,
  type Template,
  type TemplateField,
  type DREComparisonType
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { randomBytes, createHash } from "crypto";
import { sendPasswordResetEmail } from "./email";

// Tipos auxiliares para APIs
interface AuthenticatedRequest extends Request { 
  user?: User; 
  tenant?: Tenant; 
  session?: Session; 
}

// Middleware de autenticação
async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const sessionId = req.cookies?.session_id;
    
    if (!sessionId) {
      return res.status(401).json({ error: "Acesso negado: faça login" });
    }
    
    const session = await storage.getSession(sessionId);
    if (!session) {
      res.clearCookie('session_id');
      return res.status(401).json({ error: "Sessão inválida ou expirada" });
    }
    
    const user = await storage.getUser(session.userId);
    const tenant = await storage.getTenant(session.tenantId);
    
    if (!user || !tenant) {
      res.clearCookie('session_id');
      return res.status(401).json({ error: "Usuário ou empresa não encontrados" });
    }
    
    if (!user.isActive) {
      return res.status(401).json({ error: "Conta desativada" });
    }
    
    // Adicionar informações de autenticação à requisição
    req.user = user;
    req.tenant = tenant;
    req.session = session;
    
    next();
  } catch (error) {
    console.error('Erro no middleware de autenticação:', error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
}

// Middleware para verificar permissões de role
function requireRole(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Usuário não autenticado" });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: "Acesso negado: permissões insuficientes",
        required: allowedRoles,
        current: req.user.role
      });
    }
    
    next();
  };
}

// Schema para registro combinado (tenant + user)
const registerSchema = z.object({
  // Dados da empresa
  company: insertTenantSchema,
  // Dados do usuário (SEM role - sempre será "admin" para primeiro usuário)
  user: insertUserSchema.omit({ tenantId: true, role: true })
});

// Função para fazer hash seguro de tokens de reset
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

// Configuração do multer para upload de arquivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true)
    } else {
      cb(new Error('Apenas arquivos PDF são permitidos'))
    }
  }
})

export async function registerRoutes(app: Express): Promise<Server> {
  
  // === AUTENTICAÇÃO ===
  
  // POST /api/auth/register - Registro de nova empresa + usuário
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Verificar se usuário já existe
      const existingUser = await storage.getUserByEmail(validatedData.user.email);
      if (existingUser) {
        return res.status(400).json({ 
          error: "Usuário já existe com este email" 
        });
      }
      
      // Criar tenant e usuário em transação atômica
      const { tenant, user } = await storage.createTenantWithUser(
        validatedData.company,
        { ...validatedData.user, role: "admin" } // Primeiro usuário sempre é admin
      );
      
      // Criar sessão
      const session = await storage.createSession({
        userId: user.id,
        tenantId: tenant.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 dias
      });
      
      // Configurar cookie de sessão
      res.cookie('session_id', session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });
      
      res.status(201).json({
        message: "Conta criada com sucesso",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          industry: tenant.industry,
          size: tenant.size
        }
      });
      
    } catch (error) {
      console.error('Erro no registro:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // POST /api/auth/login - Login de usuário
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Buscar usuário
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Email ou senha inválidos" });
      }
      
      // Verificar senha
      const isValidPassword = await storage.validatePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Email ou senha inválidos" });
      }
      
      // Verificar se usuário está ativo
      if (!user.isActive) {
        return res.status(401).json({ error: "Conta desativada" });
      }
      
      // Buscar tenant
      const tenant = await storage.getTenant(user.tenantId);
      if (!tenant) {
        return res.status(500).json({ error: "Empresa não encontrada" });
      }
      
      // Remover sessões antigas do usuário
      await storage.deleteUserSessions(user.id);
      
      // Criar nova sessão
      const session = await storage.createSession({
        userId: user.id,
        tenantId: tenant.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 dias
      });
      
      // Configurar cookie de sessão
      res.cookie('session_id', session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });
      
      res.json({
        message: "Login realizado com sucesso",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          industry: tenant.industry,
          size: tenant.size
        }
      });
      
    } catch (error) {
      console.error('Erro no login:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // POST /api/auth/logout - Logout de usuário
  app.post("/api/auth/logout", async (req, res) => {
    try {
      const sessionId = req.cookies?.session_id;
      
      if (sessionId) {
        await storage.deleteSession(sessionId);
      }
      
      res.clearCookie('session_id');
      res.json({ message: "Logout realizado com sucesso" });
      
    } catch (error) {
      console.error('Erro no logout:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // GET /api/auth/me - Verificar usuário autenticado
  app.get("/api/auth/me", async (req, res) => {
    try {
      const sessionId = req.cookies?.session_id;
      
      if (!sessionId) {
        return res.status(401).json({ error: "Não autenticado" });
      }
      
      const session = await storage.getSession(sessionId);
      if (!session) {
        res.clearCookie('session_id');
        return res.status(401).json({ error: "Sessão inválida ou expirada" });
      }
      
      const user = await storage.getUser(session.userId);
      const tenant = await storage.getTenant(session.tenantId);
      
      if (!user || !tenant) {
        res.clearCookie('session_id');
        return res.status(401).json({ error: "Usuário ou empresa não encontrados" });
      }
      
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          industry: tenant.industry,
          size: tenant.size
        }
      });
      
    } catch (error) {
      console.error('Erro ao verificar usuário:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // POST /api/auth/forgot-password - Solicitar reset de senha
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);
      
      // Buscar usuário por email
      const user = await storage.getUserByEmail(email);
      
      // Por segurança, sempre retornar sucesso mesmo se usuário não existe
      // Isso evita enumeration attacks
      if (!user) {
        return res.json({ 
          message: "Se o email existir em nossa base, você receberá instruções para resetar sua senha" 
        });
      }
      
      // Gerar token seguro (64 caracteres hex)
      const token = randomBytes(32).toString('hex');
      
      // Fazer hash do token antes de armazenar (SEGURANÇA)
      const tokenHash = hashToken(token);
      
      // Token expira em 1 hora
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      
      // Salvar HASH do token no banco (nunca o token em texto puro)
      await storage.createPasswordResetToken(user.id, tokenHash, expiresAt);
      
      // Enviar email com link de reset
      try {
        await sendPasswordResetEmail(email, token, user.name);
        console.log(`Email de reset enviado para: ${email}`);
      } catch (emailError) {
        console.error('Erro ao enviar email:', emailError);
        // Continuar mesmo se email falhar - token já foi criado
        // Em produção, você pode querer retornar erro aqui
      }
      
      // Fallback: logar token no console apenas em desenvolvimento
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Reset token para ${email}: ${token}`);
        console.log(`Link de reset: http://localhost:5000/reset-password?token=${token}`);
      }
      
      res.json({ 
        message: "Se o email existir em nossa base, você receberá instruções para resetar sua senha"
      });
      
    } catch (error) {
      console.error('Erro no forgot password:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Email inválido", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // POST /api/auth/reset-password - Resetar senha com token
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = resetPasswordSchema.parse(req.body);
      
      // Fazer hash do token recebido para comparar com o hash armazenado (SEGURANÇA)
      const tokenHash = hashToken(token);
      
      // Buscar token pelo hash
      const tokenData = await storage.getPasswordResetToken(tokenHash);
      
      if (!tokenData) {
        return res.status(400).json({ error: "Token inválido ou expirado" });
      }
      
      // Verificar se token já foi usado
      if (tokenData.used) {
        return res.status(400).json({ error: "Token já foi utilizado" });
      }
      
      // Verificar se token expirou
      if (tokenData.expiresAt < new Date()) {
        await storage.deletePasswordResetToken(tokenHash);
        return res.status(400).json({ error: "Token expirado" });
      }
      
      // Hash da nova senha
      const hashedPassword = await storage.hashPassword(newPassword);
      
      // Atualizar senha do usuário
      await storage.updateUserPassword(tokenData.userId, hashedPassword);
      
      // Marcar token como usado
      await storage.markPasswordResetTokenAsUsed(tokenHash);
      
      // Limpar todas as sessões do usuário (força novo login)
      await storage.deleteUserSessions(tokenData.userId);
      
      res.json({ 
        message: "Senha redefinida com sucesso! Faça login com sua nova senha" 
      });
      
    } catch (error) {
      console.error('Erro no reset password:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Dados inválidos", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // === ADMINISTRAÇÃO MULTI-TENANT ===
  
  // GET /api/admin/users - Listar usuários do tenant (somente admin)
  app.get("/api/admin/users", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res) => {
    try {
      const tenantUsers = await storage.getUsersInTenant(req.tenant!.id);
      
      // Remover senhas dos dados retornados
      const safeUsers = tenantUsers.map(user => ({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }));
      
      res.json({ users: safeUsers });
    } catch (error) {
      console.error('Erro ao listar usuários:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // POST /api/admin/cleanup-sessions - Limpar sessões expiradas (somente admin)
  app.post("/api/admin/cleanup-sessions", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res) => {
    try {
      const removedCount = await storage.cleanExpiredSessions();
      res.json({ 
        message: `${removedCount} sessões expiradas removidas`,
        removedCount 
      });
    } catch (error) {
      console.error('Erro ao limpar sessões:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // === UPLOAD DE DOCUMENTOS ===
  
  // POST /api/documents/upload - Upload REAL de documentos financeiros
  app.post("/api/documents/upload", requireAuth, upload.single('file'), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Nenhum arquivo foi enviado" });
      }
      
      const { reportType = "DRE" } = req.body;
      const fileName = req.file.originalname;
      const fileSize = req.file.size;
      
      // Salvar arquivo REAL no storage
      const privateBucketDir = process.env.PRIVATE_OBJECT_DIR || "/tmp/uploads";
      
      // Criar diretório se não existir
      const tenantDir = `${privateBucketDir}/${req.tenant!.id}`;
      await fs.mkdir(tenantDir, { recursive: true });
      
      // Criar nome único para o arquivo
      const timestamp = Date.now();
      const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
      const uniqueFileName = `${timestamp}_${sanitizedFileName}`;
      const filePath = `${tenantDir}/${uniqueFileName}`;
      
      // SALVAR ARQUIVO REAL no disco
      await fs.writeFile(filePath, req.file.buffer);
      console.log(`Arquivo salvo: ${filePath}`);
      
      // Criar documento no banco
      const document = await storage.createFinancialDocument({
        tenantId: req.tenant!.id,
        userId: req.user!.id,
        fileName,
        fileType: "PDF",
        fileSize,
        fileUrl: filePath, // Path real no Object Storage
        reportType,
      });
      
      console.log(`Documento criado: ${document.fileName} para tenant ${req.tenant!.id}`);
      
      res.status(201).json({ 
        message: "Upload realizado com sucesso",
        document: {
          id: document.id,
          fileName: document.fileName,
          fileSize: document.fileSize,
          fileUrl: document.fileUrl,
          status: document.status,
          createdAt: document.createdAt
        }
      });
    } catch (error) {
      console.error('Erro no upload:', error);
      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: "Arquivo muito grande. Máximo 10MB." });
        }
      }
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // GET /api/documents - Listar documentos do tenant
  app.get("/api/documents", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const documents = await storage.getFinancialDocumentsForTenant(req.tenant!.id);
      res.json({ documents });
    } catch (error) {
      console.error('Erro ao listar documentos:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // GET /api/documents/:id - Obter documento específico
  app.get("/api/documents/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const document = await storage.getFinancialDocument(id, req.tenant!.id);
      
      if (!document) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }
      
      res.json({ document });
    } catch (error) {
      console.error('Erro ao obter documento:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // GET /api/documents/:id/download - Stream arquivo REAL do documento
  app.get("/api/documents/:id/download", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const document = await storage.getFinancialDocument(id, req.tenant!.id);
      
      if (!document) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }
      
      // Verificar se arquivo existe no disco
      const filePath = document.fileUrl;
      try {
        await fs.access(filePath);
      } catch {
        return res.status(404).json({ error: "Arquivo não encontrado no storage" });
      }
      
      // Stream arquivo REAL para o cliente
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${document.fileName}"`);
      res.setHeader('Content-Length', document.fileSize.toString());
      
      // Ler e enviar arquivo
      const fileBuffer = await fs.readFile(filePath);
      res.send(fileBuffer);
      
    } catch (error) {
      console.error('Erro ao baixar documento:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // DELETE /api/documents/:id - Remover documento
  app.delete("/api/documents/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const document = await storage.getFinancialDocument(id, req.tenant!.id);
      
      if (!document) {
        return res.status(404).json({ error: "Documento não encontrado" });
      }
      
      await storage.deleteFinancialDocument(id, req.tenant!.id);
      res.json({ message: "Documento removido com sucesso" });
    } catch (error) {
      console.error('Erro ao remover documento:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // === ENTRADA MANUAL: FILIAIS ===

  // POST /api/branches - Criar nova filial
  app.post("/api/branches", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertBranchSchema.parse(req.body);
      const branch = await storage.createBranch({
        ...validatedData,
        tenantId: req.tenant!.id
      } as any); // Workaround: storage interface needs fixing
      res.json(branch);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Erro ao criar filial" });
    }
  });

  // GET /api/branches - Listar filiais do tenant
  app.get("/api/branches", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const branches = await storage.getBranchesByTenant(req.tenant!.id);
      res.json(branches);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar filiais" });
    }
  });

  // === ENTRADA MANUAL: PERÍODOS ===

  // POST /api/manual-periods - Criar período
  app.post("/api/manual-periods", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertManualEntryPeriodSchema.parse(req.body);
      const period = await storage.createManualPeriod(validatedData);
      res.json(period);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Erro ao criar período" });
    }
  });

  // GET /api/manual-entry-periods - Listar todos os períodos do tenant (da primeira branch ativa)
  app.get("/api/manual-entry-periods", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Buscar a primeira branch ativa do tenant (geralmente é a Matriz)
      const branches = await storage.getBranchesByTenant(req.tenant!.id);
      const firstBranch = branches.find(b => b.isActive);
      
      if (!firstBranch) {
        return res.status(404).json({ error: "Nenhuma filial encontrada" });
      }
      
      const periods = await storage.getManualPeriodsByBranch(firstBranch.id, req.tenant!.id);
      res.json(periods);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar períodos" });
    }
  });

  // GET /api/manual-periods/:branchId - Listar períodos de uma filial
  app.get("/api/manual-periods/:branchId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const periods = await storage.getManualPeriodsByBranch(req.params.branchId, req.tenant!.id);
      res.json(periods);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar períodos" });
    }
  });

  // === ENTRADA MANUAL: FORMULÁRIOS ===

  // POST /api/manual-forms - Criar formulário
  app.post("/api/manual-forms", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertManualFormSchema.parse(req.body);
      const form = await storage.createManualForm(validatedData);
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Erro ao criar formulário" });
    }
  });

  // GET /api/manual-forms/period/:periodId - Buscar formulário por período
  app.get("/api/manual-forms/period/:periodId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const form = await storage.getManualFormByPeriod(req.params.periodId, req.tenant!.id);
      if (!form) {
        return res.status(404).json({ error: "Formulário não encontrado" });
      }
      res.json(form);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar formulário" });
    }
  });

  // GET /api/reports/dre/:periodId - Buscar dados da DRE para um período
  app.get("/api/reports/dre/:periodId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const dreData = await storage.getDREData(req.params.periodId, req.tenant!.id);
      res.json(dreData);
    } catch (error: any) {
      console.error('Erro ao buscar dados da DRE:', error);
      res.status(500).json({ error: error.message || "Erro ao buscar dados da DRE" });
    }
  });

  // GET /api/reports/dre/comparative/:branchId/:periodId - Buscar DRE comparativo
  app.get("/api/reports/dre/comparative/:branchId/:periodId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Validar query param
      const comparisonSchema = z.object({
        comparison: dreComparisonTypeSchema
      });

      const { comparison } = comparisonSchema.parse(req.query);

      // Buscar DRE comparativo
      const comparativeData = await storage.getDREComparatives(
        req.params.branchId,
        req.params.periodId,
        req.tenant!.id,
        comparison
      );

      res.json(comparativeData);
    } catch (error: any) {
      console.error('Erro ao buscar DRE comparativo:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Parâmetros inválidos", 
          details: error.errors 
        });
      }
      res.status(500).json({ error: error.message || "Erro ao buscar DRE comparativo" });
    }
  });

  // GET /api/reports/balance-sheet/:periodId - Buscar dados do Balanço Patrimonial para um período
  app.get("/api/reports/balance-sheet/:periodId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const balanceSheetData = await storage.getBalanceSheetData(req.params.periodId, req.tenant!.id);
      res.json(balanceSheetData);
    } catch (error: any) {
      console.error('Erro ao buscar dados do Balanço Patrimonial:', error);
      res.status(500).json({ error: error.message || "Erro ao buscar dados do Balanço Patrimonial" });
    }
  });

  // GET /api/reports/cash-flow/:periodId - Buscar dados do Fluxo de Caixa para um período
  app.get("/api/reports/cash-flow/:periodId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const cashFlowData = await storage.getCashFlowData(req.params.periodId, req.tenant!.id);
      res.json(cashFlowData);
    } catch (error: any) {
      console.error('Erro ao buscar dados do Fluxo de Caixa:', error);
      res.status(500).json({ error: error.message || "Erro ao buscar dados do Fluxo de Caixa" });
    }
  });

  // PUT /api/manual-forms/:formId/status - Atualizar status do formulário
  app.put("/api/manual-forms/:formId/status", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { status } = req.body;
      const form = await storage.updateManualFormStatus(req.params.formId, req.tenant!.id, status, req.user!.id);
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ error: "Erro ao atualizar status" });
    }
  });

  // === ENTRADA MANUAL: CAMPOS ===

  // POST /api/manual-fields - Criar campo
  app.post("/api/manual-fields", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertManualFieldSchema.parse(req.body);
      const field = await storage.createManualField(validatedData);
      res.json(field);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Erro ao criar campo" });
    }
  });

  // GET /api/manual-fields/form/:formId - Listar campos de um formulário
  app.get("/api/manual-fields/form/:formId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fields = await storage.getManualFieldsByForm(req.params.formId, req.tenant!.id);
      res.json(fields);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar campos" });
    }
  });

  // GET /api/manual-fields/form/:formId/tab/:tabName - Listar campos de uma aba
  app.get("/api/manual-fields/form/:formId/tab/:tabName", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fields = await storage.getManualFieldsByTab(req.params.formId, req.params.tabName, req.tenant!.id);
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      res.set('ETag', `"${Date.now()}"`);
      res.status(200).json(fields);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar campos da aba" });
    }
  });

  // PUT /api/manual-fields/:fieldId/label - Renomear campo
  app.put("/api/manual-fields/:fieldId/label", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { label } = req.body;
      const field = await storage.updateManualFieldLabel(req.params.fieldId, req.tenant!.id, label);
      res.json(field);
    } catch (error: any) {
      res.status(400).json({ error: "Erro ao renomear campo" });
    }
  });

  // DELETE /api/manual-fields/:fieldId - Deletar campo
  app.delete("/api/manual-fields/:fieldId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.deleteManualField(req.params.fieldId, req.tenant!.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao deletar campo" });
    }
  });

  // === ENTRADA MANUAL: VALORES ===

  // POST /api/manual-field-values - Salvar valor (APENAS campos MONEY)
  app.post("/api/manual-field-values", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertManualFieldValueSchema.parse(req.body);
      
      // Buscar informações do campo para validar se é MONEY
      const field = await storage.getManualFieldById(validatedData.fieldId, req.tenant!.id);
      
      if (!field) {
        return res.status(404).json({ error: "Campo não encontrado" });
      }
      
      // REGRA: Salvar apenas campos do tipo MONEY
      if (field.fieldType !== "MONEY") {
        console.log("[SAVE VALUE] Ignorado - campo não é MONEY:", {
          fieldId: validatedData.fieldId,
          fieldType: field.fieldType,
          label: field.label
        });
        return res.json({ 
          success: true, 
          message: "Campos CALCULATED e COMPOSITE não são salvos no banco",
          ignored: true 
        });
      }
      
      console.log("[SAVE VALUE] Salvando campo MONEY:", {
        fieldId: validatedData.fieldId,
        value: validatedData.value,
        label: field.label
      });
      
      const value = await storage.saveManualFieldValue(validatedData);
      console.log("[SAVE VALUE] Salvo com sucesso:", {
        id: value.id,
        fieldId: value.fieldId,
        value: value.value
      });
      res.json(value);
    } catch (error: any) {
      console.error("[SAVE VALUE] Erro:", error);
      res.status(400).json({ error: error.message || "Erro ao salvar valor" });
    }
  });

  // GET /api/manual-field-values/:fieldId - Buscar valores de um campo
  app.get("/api/manual-field-values/:fieldId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const periodId = req.query.periodId as string | undefined;
      const values = await storage.getManualFieldValues(req.params.fieldId, req.tenant!.id, periodId);
      console.log(`[GET VALUES] fieldId: ${req.params.fieldId}, periodId: ${periodId || "all"}, count: ${values.length}`, values.map(v => ({ id: v.id, value: v.value })));
      res.json(values);
    } catch (error: any) {
      res.status(500).json({ error: "Erro ao buscar valores" });
    }
  });

  // === TEMPLATES ===

  // POST /api/templates - Criar template
  app.post("/api/templates", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { name, sector, description, fields } = req.body;
      
      console.log("[DEBUG] Recebido pedido de criação de template:");
      console.log(`- Nome: ${name}`);
      console.log(`- Setor: ${sector}`);
      console.log(`- Total de campos: ${fields?.length || 0}`);
      
      if (!name || !sector || !Array.isArray(fields)) {
        console.log("[ERRO] Validação falhou: faltam dados obrigatórios");
        return res.status(400).json({ error: "Nome, setor e campos são obrigatórios" });
      }
      
      if (fields.length === 0) {
        console.log("[ERRO] Nenhum campo fornecido");
        return res.status(400).json({ error: "É necessário ter pelo menos um campo" });
      }
      
      // Create template
      console.log("[DEBUG] Criando template no banco...");
      const template = await storage.createTemplate({
        name,
        sector,
        description: description || "",
        tenantId: req.tenant!.id
      });
      console.log(`[DEBUG] Template criado com ID: ${template.id}`);
      
      // Map to track old IDs (from ManualField) to new template field IDs
      const idMap = new Map<string, string>();
      
      // STEP 1: Create parent fields first (fields without parentFieldId)
      const parentFields = fields.filter((f: any) => !f.parentFieldId);
      console.log(`[DEBUG] Criando ${parentFields.length} campos pais...`);
      
      for (const field of parentFields) {
        console.log(`[DEBUG] Campo pai: ${field.label} (tipo: ${field.fieldType})`);
        const createdField = await storage.createTemplateField({
          templateId: template.id,
          label: field.label,
          fieldType: field.fieldType,
          tab: field.tab || null,
          parentFieldId: null,
          displayOrder: field.displayOrder || 0
        });
        // Store mapping from old field ID to new template field ID
        if (field.id) {
          idMap.set(field.id, createdField.id);
          console.log(`[DEBUG] Mapeamento: ${field.id} -> ${createdField.id}`);
        }
      }
      
      // STEP 2: Create child fields (fields with parentFieldId)
      const childFields = fields.filter((f: any) => f.parentFieldId);
      console.log(`[DEBUG] Criando ${childFields.length} campos filhos...`);
      
      for (const field of childFields) {
        // Map the old parentFieldId to the new template field ID
        const newParentId = idMap.get(field.parentFieldId);
        console.log(`[DEBUG] Campo filho: ${field.label}, parentId antigo: ${field.parentFieldId}, novo: ${newParentId}`);
        
        if (!newParentId) {
          console.log(`[ERRO] Parent ID não encontrado no mapa para campo: ${field.label}`);
        }
        
        await storage.createTemplateField({
          templateId: template.id,
          label: field.label,
          fieldType: field.fieldType,
          tab: field.tab || null,
          parentFieldId: newParentId || null,
          displayOrder: field.displayOrder || 0
        });
      }
      
      // Update fields count
      await storage.updateTemplateFieldsCount(template.id, fields.length);
      console.log(`[DEBUG] Template salvo com sucesso! Total de campos: ${fields.length}`);
      
      res.json(template);
    } catch (error: any) {
      console.error("[ERRO] Erro ao criar template:", error);
      res.status(500).json({ error: "Erro ao criar template" });
    }
  });

  // GET /api/templates - Listar templates do tenant
  app.get("/api/templates", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const templates = await storage.getTemplates(req.tenant!.id);
      res.json(templates);
    } catch (error: any) {
      console.error("Erro ao buscar templates:", error);
      res.status(500).json({ error: "Erro ao buscar templates" });
    }
  });

  // GET /api/templates/:id - Buscar template específico
  app.get("/api/templates/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const template = await storage.getTemplate(req.params.id, req.tenant!.id);
      if (!template) {
        return res.status(404).json({ error: "Template não encontrado" });
      }
      res.json(template);
    } catch (error: any) {
      console.error("Erro ao buscar template:", error);
      res.status(500).json({ error: "Erro ao buscar template" });
    }
  });

  // GET /api/templates/:id/fields - Buscar campos de um template
  app.get("/api/templates/:id/fields", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fields = await storage.getTemplateFields(req.params.id, req.tenant!.id);
      res.json(fields);
    } catch (error: any) {
      console.error("Erro ao buscar campos do template:", error);
      res.status(500).json({ error: "Erro ao buscar campos" });
    }
  });

  // PUT /api/templates/:id - Atualizar template
  app.put("/api/templates/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const updateData = insertTemplateSchema.partial().parse(req.body);
      const template = await storage.updateTemplate(req.params.id, req.tenant!.id, updateData);
      
      if (!template) {
        return res.status(404).json({ error: "Template não encontrado" });
      }
      
      res.json(template);
    } catch (error: any) {
      console.error("Erro ao atualizar template:", error);
      res.status(400).json({ error: "Erro ao atualizar template" });
    }
  });

  // DELETE /api/templates/:id - Deletar template
  app.delete("/api/templates/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.deleteTemplate(req.params.id, req.tenant!.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Erro ao deletar template:", error);
      res.status(500).json({ error: "Erro ao deletar template" });
    }
  });

  // POST /api/templates/:templateId/fields - Adicionar campo ao template
  app.post("/api/templates/:templateId/fields", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fieldData = insertTemplateFieldSchema.parse({
        ...req.body,
        templateId: req.params.templateId
      });
      
      const field = await storage.createTemplateField(fieldData);
      
      // Atualizar contagem de campos
      const fields = await storage.getTemplateFields(req.params.templateId, req.tenant!.id);
      await storage.updateTemplateFieldsCount(req.params.templateId, fields.length);
      
      res.json(field);
    } catch (error: any) {
      console.error("Erro ao adicionar campo:", error);
      res.status(400).json({ error: "Erro ao adicionar campo" });
    }
  });

  // PUT /api/templates/:templateId/fields/:fieldId - Atualizar campo do template
  app.put("/api/templates/:templateId/fields/:fieldId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const updateData = insertTemplateFieldSchema.partial().parse(req.body);
      const field = await storage.updateTemplateField(
        req.params.fieldId,
        req.params.templateId,
        req.tenant!.id,
        updateData
      );
      
      if (!field) {
        return res.status(404).json({ error: "Campo não encontrado" });
      }
      
      res.json(field);
    } catch (error: any) {
      console.error("Erro ao atualizar campo:", error);
      res.status(400).json({ error: "Erro ao atualizar campo" });
    }
  });

  // DELETE /api/templates/:templateId/fields/:fieldId - Deletar campo do template
  app.delete("/api/templates/:templateId/fields/:fieldId", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      await storage.deleteTemplateField(
        req.params.fieldId,
        req.params.templateId,
        req.tenant!.id
      );
      
      // Atualizar contagem de campos
      const fields = await storage.getTemplateFields(req.params.templateId, req.tenant!.id);
      await storage.updateTemplateFieldsCount(req.params.templateId, fields.length);
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Erro ao deletar campo:", error);
      res.status(500).json({ error: "Erro ao deletar campo" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
