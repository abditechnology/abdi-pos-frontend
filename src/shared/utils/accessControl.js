const ROLE_LABELS = {
  superadmin: 'Superadmin SaaS',
  owner: 'Owner / Admin Toko',
  tenant_admin: 'Owner / Admin Toko',
  manager: 'Manager',
  supervisor: 'Supervisor',
  cashier: 'Kasir',
  staff: 'Staf',
  kitchen: 'Dapur'
}

/**
 * Normalize role code so 'owner' and 'tenant_admin' are treated consistently.
 */
export function normalizeRoleCode(roleCode) {
  if (!roleCode) return ''
  const code = String(roleCode).toLowerCase()
  if (code === 'tenant_admin') return 'owner'
  return code
}

export function getRoleLabel(roleCode) {
  const code = String(roleCode || '').toLowerCase()
  return ROLE_LABELS[code] || 'Pengguna'
}

export function formatRoleList(allowedRoles = []) {
  const labels = []
  for (const role of allowedRoles) {
    const label = getRoleLabel(role)
    if (!labels.includes(label)) {
      labels.push(label)
    }
  }

  if (labels.length === 0) return 'Pengguna Berwenang'
  if (labels.length === 1) return labels[0]
  if (labels.length === 2) return `${labels[0]} atau ${labels[1]}`
  return `${labels.slice(0, -1).join(', ')}, atau ${labels[labels.length - 1]}`
}

/**
 * Check if the current user can access a menu or route restricted by roles.
 */
export function canAccessRoles(user, allowedRoles = [], { requiresSuperadmin = false } = {}) {
  if (!user) return false

  const userRole = normalizeRoleCode(user.roleCode)

  if (requiresSuperadmin) {
    return userRole === 'superadmin' || Boolean(user.isImpersonating)
  }

  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return true
  }

  // Superadmin can preview tenant menus unless explicitly excluded
  if (userRole === 'superadmin') {
    return true
  }

  const normalizedAllowed = allowedRoles.map(normalizeRoleCode)
  return normalizedAllowed.includes(userRole)
}

/**
 * Build a clear, user-friendly Indonesian notification when a menu/feature is restricted.
 */
export function getAccessDeniedMessage({
  title = 'menu ini',
  allowedRoles = [],
  requiresSuperadmin = false,
  currentRoleCode = ''
} = {}) {
  const currentLabel = getRoleLabel(currentRoleCode)

  if (requiresSuperadmin) {
    return `Menu "${title}" hanya dapat diakses oleh Superadmin SaaS. Peran Anda saat ini: ${currentLabel}.`
  }

  const requiredLabel = formatRoleList(allowedRoles)
  return `Menu "${title}" hanya dapat diakses oleh ${requiredLabel}. Peran Anda saat ini: ${currentLabel}.`
}
