import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertTenantSchema, 
  loginSchema,
  type User,
  type Tenant,
  type Session
} from "@shared/schema";
import { z } from "zod";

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
        validatedData.user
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

  const httpServer = createServer(app);
  return httpServer;
}
