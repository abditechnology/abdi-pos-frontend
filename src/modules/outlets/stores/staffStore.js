import { defineStore } from 'pinia'
import { ref } from 'vue'
import { outletService } from '@/shared/services/outletService'

const ROLE_TO_BACKEND_CODE = {
  OWNER: 'tenant_admin',
  SUPERVISOR: 'supervisor',
  CASHIER: 'cashier',
  KITCHEN: 'kitchen'
}

function mapRoleFromBackend(roleObj) {
  const roleCode = (roleObj?.code || roleObj?.name || 'cashier').toUpperCase()
  if (roleCode.includes('ADMIN') || roleCode.includes('OWNER')) return 'OWNER'
  if (roleCode.includes('SUPERVISOR') || roleCode.includes('MANAGER')) return 'SUPERVISOR'
  if (roleCode.includes('KITCHEN') || roleCode.includes('DAPUR')) return 'KITCHEN'
  return 'CASHIER'
}

export const useStaffStore = defineStore('staff', () => {
  const staffList = ref([])
  const isLoading = ref(false)

  function mapUserFromBackend(u) {
    const roleObj = u.roles?.[0]
    const outlet = u.outlets?.[0]
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || '-',
      role: mapRoleFromBackend(roleObj),
      outletId: outlet?.id || null,
      outletName: outlet?.name || 'Semua Cabang (Global)',
      status: (u.status || 'active').toUpperCase(),
      joinedDate: u.created_at ? String(u.created_at).slice(0, 10) : '',
      lastLoginAt: u.last_login_at || null
    }
  }

  async function fetchStaff() {
    isLoading.value = true
    try {
      const res = await outletService.getUsers()
      if (res?.data && Array.isArray(res.data)) {
        staffList.value = res.data.map(mapUserFromBackend)
      }
    } catch (err) {
      console.warn('Backend fetchStaff offline, keeping current staff list:', err.message)
    } finally {
      isLoading.value = false
    }
    return staffList.value
  }

  // Actions
  async function addStaff(data) {
    const roleCode = ROLE_TO_BACKEND_CODE[data.role] || 'cashier'
    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      status: 'active',
      role_code: roleCode,
      outlets: data.outletId ? [Number(data.outletId)] : []
    }

    try {
      const res = await outletService.createUser(payload)
      if (res?.data) {
        const created = mapUserFromBackend(res.data)
        staffList.value.unshift(created)
        return created
      }
    } catch (err) {
      const isOffline = err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504
      if (!isOffline) {
        throw err
      }
      console.warn('Backend createUser offline, falling back to local add:', err.message)
    }

    const newStaff = {
      id: `usr-${Date.now()}`,
      status: 'ACTIVE',
      joinedDate: new Date().toISOString().slice(0, 10),
      lastLoginAt: null,
      ...data
    }
    staffList.value.unshift(newStaff)
    return newStaff
  }

  async function updateStaff(id, data) {
    const roleCode = ROLE_TO_BACKEND_CODE[data.role] || 'cashier'
    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      status: (data.status || 'ACTIVE').toLowerCase(),
      role_code: roleCode,
      outlets: data.outletId ? [Number(data.outletId)] : []
    }
    if (data.password) {
      payload.password = data.password
      payload.password_confirmation = data.passwordConfirmation || data.password
    }

    try {
      const res = await outletService.updateUser(id, payload)
      if (res?.data) {
        const updated = mapUserFromBackend(res.data)
        const idx = staffList.value.findIndex(s => s.id === id)
        if (idx !== -1) staffList.value[idx] = updated
        return updated
      }
    } catch (err) {
      const isOffline = err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504
      if (!isOffline) {
        throw err
      }
      console.warn('Backend updateUser offline, falling back to local update:', err.message)
    }

    const idx = staffList.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      staffList.value[idx] = { ...staffList.value[idx], ...data }
      return staffList.value[idx]
    }
    return null
  }

  async function deleteStaff(id) {
    try {
      await outletService.deleteUser(id)
    } catch (err) {
      const isOffline = err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504
      if (!isOffline) {
        throw err
      }
      console.warn('Backend deleteUser offline, falling back to local delete:', err.message)
    }

    const idx = staffList.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      staffList.value.splice(idx, 1)
      return true
    }
    return false
  }

  return {
    staffList,
    isLoading,
    fetchStaff,
    addStaff,
    updateStaff,
    deleteStaff
  }
})
