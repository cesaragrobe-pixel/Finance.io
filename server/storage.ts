import { db } from "./db";
import { 
  users, 
  tenants, 
  sessions,
  type User, 
  type InsertUser,
  type Tenant,
  type InsertTenant,
  type Session,
  type InsertSession
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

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
  
  // Autenticação
  validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  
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
    // Hash da senha antes de salvar
    const hashedPassword = await this.hashPassword(insertUser.password);
    
    const result = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
        role: insertUser.role || "user"
      })
      .returning();
    
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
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
}

// Para compatibilidade com MemStorage durante desenvolvimento
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tenants: Map<string, Tenant>;
  private sessions: Map<string, Session>;

  constructor() {
    this.users = new Map();
    this.tenants = new Map();
    this.sessions = new Map();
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
    const id = randomUUID();
    const hashedPassword = await this.hashPassword(insertUser.password);
    
    const user: User = {
      id,
      email: insertUser.email,
      password: hashedPassword,
      name: insertUser.name,
      role: insertUser.role || "user",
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
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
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
}

// Usar DatabaseStorage por padrão, MemStorage apenas para testes
export const storage = new DatabaseStorage();