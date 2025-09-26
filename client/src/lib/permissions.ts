// Sistema simples de permissões para controlar funcionalidades por role de usuário

export type UserRole = 'user' | 'developer' | 'admin'

export interface UserPermissions {
  canViewBenchmark: boolean
  canAccessDevFeatures: boolean
  canManageSettings: boolean
}

/**
 * Detecta o role do usuário atual
 * Para desenvolvimento, usa localStorage ou environment variable
 * Em produção, seria integrado com sistema de autenticação
 */
export function getCurrentUserRole(): UserRole {
  // Verifica se há uma flag de desenvolvedor no ambiente
  if (import.meta.env.VITE_DEV_MODE === 'true') {
    return 'developer'
  }
  
  // Verifica se há override no localStorage (para desenvolvimento)
  const roleOverride = localStorage.getItem('dev_user_role')
  if (roleOverride && ['user', 'developer', 'admin'].includes(roleOverride)) {
    return roleOverride as UserRole
  }
  
  // Verifica outras formas de identificar desenvolvedores
  // Por exemplo, domínios específicos, IPs, ou flags
  const hostname = window.location.hostname
  if (hostname === 'localhost' || hostname.includes('dev') || hostname.includes('staging')) {
    // Em ambiente de desenvolvimento, permite acesso de desenvolvedor
    return 'developer'
  }
  
  // Por padrão, usuário comum
  return 'user'
}

/**
 * Calcula as permissões baseadas no role do usuário
 */
export function getUserPermissions(role: UserRole = getCurrentUserRole()): UserPermissions {
  switch (role) {
    case 'admin':
      return {
        canViewBenchmark: true,
        canAccessDevFeatures: true,
        canManageSettings: true
      }
    
    case 'developer':
      return {
        canViewBenchmark: true,
        canAccessDevFeatures: true,
        canManageSettings: false
      }
    
    case 'user':
    default:
      return {
        canViewBenchmark: false,
        canAccessDevFeatures: false,
        canManageSettings: false
      }
  }
}

/**
 * Hook para verificar se usuário pode visualizar benchmark
 */
export function canUserAccessBenchmark(): boolean {
  const permissions = getUserPermissions()
  return permissions.canViewBenchmark
}

/**
 * Função para desenvolvedores testarem diferentes roles
 * Só funciona em ambiente de desenvolvimento
 */
export function setDeveloperRole(role: UserRole): void {
  if (import.meta.env.DEV) {
    localStorage.setItem('dev_user_role', role)
    console.log(`🔧 [DEV] User role set to: ${role}`)
    console.log('🔄 [DEV] Refresh page to see changes')
  } else {
    console.warn('setDeveloperRole() only works in development mode')
  }
}

// Utilitário para desenvolvedores testarem no console
if (import.meta.env.DEV) {
  // @ts-ignore - Adiciona funções globais apenas em desenvolvimento
  window.setUserRole = setDeveloperRole
  // @ts-ignore
  window.checkPermissions = () => {
    const role = getCurrentUserRole()
    const permissions = getUserPermissions(role)
    console.log('👤 Current role:', role)
    console.log('🔐 Permissions:', permissions)
    return { role, permissions }
  }
}