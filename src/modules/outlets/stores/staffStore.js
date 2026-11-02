import { defineStore } from 'pinia'
import { ref } from 'vue'
import { outletService } from '@/shared/services/outletService'

export const useStaffStore = defineStore('staff', () => {
  const staffList = ref([
    {
      id: 1,
      name: 'Abdulloh Najib',
      email: 'najib@martabaknusantara.com',
      phone: '081234567890',
      role: 'OWNER',
      outletId: null,
      outletName: 'Semua Cabang (Global)',
      status: 'ACTIVE',
      joinedDate: '2026-01-01',
      lastLogin: '2026-10-25 10:30'
    },
    {
      id: 2,
      name: 'Ahmad Faiz',
      email: 'kasir.tebet@martabaknusantara.com',
      phone: '081234567802',
      role: 'CASHIER',
      outletId: 2,
      outletName: 'Outlet Cabang - Tebet',
      status: 'ACTIVE',
      joinedDate: '2026-02-15',
      lastLogin: '2026-10-25 08:00'
    }
  ])

  const isLoading = ref(false)

  function mapUserFromBackend(u) {
    const roleObj = u.roles?.[0]
    const roleCode = (roleObj?.code || roleObj?.name || 'cashier').toUpperCase()
    let mappedRole = 'CASHIER'
    if (roleCode.includes('ADMIN') || roleCode.includes('OWNER')) mappedRole = 'OWNER'
    else if (roleCode.includes('SUPERVISOR') || roleCode.includes('MANAGER')) mappedRole = 'SUPERVISOR'
    else if (roleCode.includes('KITCHEN') || roleCode.includes('DAPUR')) mappedRole = 'KITCHEN'

    const outlet = u.outlets?.[0]
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || '-',
      role: mappedRole,
      outletId: outlet?.id || null,
      outletName: outlet?.name || 'Semua Cabang (Global)',
      status: (u.status || 'active').toUpperCase(),
      joinedDate: u.created_at ? String(u.created_at).slice(0, 10) : '2026-01-01',
      lastLogin: u.last_login_at || 'Belum pernah login'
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
      console.warn('Backend fetchStaff offline, using local staff list.')
    } finally {
      isLoading.value = false
    }
    return staffList.value
  }

  // Actions
  async function addStaff(data) {
    try {
      // Map role to backend role ID: 2 = Tenant Admin, 3 = Kasir
      const roleId = data.role === 'OWNER' || data.role === 'SUPERVISOR' ? 2 : 3
      const payload = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password || 'Password123!',
        status: 'active',
        roles: [roleId],
        outlets: data.outletId ? [Number(data.outletId)] : []
      }
      const res = await outletService.createUser(payload)
      if (res?.data) {
        const created = mapUserFromBackend(res.data)
        staffList.value.push(created)
        return created
      }
    } catch (err) {
      console.warn('Backend createUser failed, falling back to local add:', err)
    }

    const newStaff = {
      id: `usr-${Date.now()}`,
      status: 'ACTIVE',
      joinedDate: new Date().toISOString().slice(0, 10),
      lastLogin: 'Belum pernah login',
      ...data
    }
    staffList.value.push(newStaff)
    return newStaff
  }

  async function updateStaff(id, data) {
    try {
      const roleId = data.role === 'OWNER' || data.role === 'SUPERVISOR' ? 2 : 3
      const payload = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        status: (data.status || 'ACTIVE').toLowerCase(),
        roles: [roleId],
        outlets: data.outletId ? [Number(data.outletId)] : []
      }
      if (data.password) {
        payload.password = data.password
      }
      const res = await outletService.updateUser(id, payload)
      if (res?.data) {
        const updated = mapUserFromBackend(res.data)
        const idx = staffList.value.findIndex(s => s.id === id)
        if (idx !== -1) staffList.value[idx] = updated
        return updated
      }
    } catch (err) {
      console.warn('Backend updateUser failed, falling back to local update:', err)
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
      console.warn('Backend deleteUser failed, falling back to local delete:', err)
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
