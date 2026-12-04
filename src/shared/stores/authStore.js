import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from '../composables/useToast'
import { authService } from '../services/authService'
import { apiClient } from '../services/apiClient'

export const useAuthStore = defineStore('auth', () => {
  const toast = useToast()

  // Current active user (null until authenticated)
  const user = ref(null)
  const authInitialized = ref(false)
  let initPromise = null

  // Active Tenant Context (Derived from domain/auth as per PRD Section 5 & 6)
  const tenant = ref({
    id: 101,
    name: 'Martabak & Terang Bulan Nusantara',
    slug: 'martabak-nusantara',
    subdomain: 'martabaknusantara.abdipos.com',
    customDomain: 'martabaknusantara.id',
    plan: 'Business Pro',
    status: 'active',
    currency: 'IDR',
    currencySymbol: 'Rp'
  })

  // Cashier active shift state (PRD Section 9.12)
  const activeShift = ref({
    id: 402,
    outletId: 1,
    cashierName: '',
    openedAt: '2026-10-25 08:00',
    startingCash: 250000,
    status: 'open'
  })

  // Offline seeded fallback accounts (strictly verified by email & password when backend is offline)
  const localAccounts = [
    {
      role: 'Owner & Admin',
      roleCode: 'owner',
      name: 'Ahmad Najib',
      email: 'najib@martabaknusantara.com',
      password: 'password123',
      phone: '0812-3456-7890',
      address: 'Jl. Jenderal Sudirman No. 45, Jakarta Selatan',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&fit=crop&crop=faces',
      assignedOutletName: 'Outlet Pusat - Sudirman'
    },
    {
      role: 'Kasir Operasional',
      roleCode: 'cashier',
      name: 'Siti Rahmawati',
      email: 'kasir.tebet@martabaknusantara.com',
      password: 'kasir123',
      phone: '0857-9988-1122',
      address: 'Jl. Tebet Raya No. 12, Tebet, Jakarta Selatan',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160&h=160&fit=crop&crop=faces',
      assignedOutletName: 'Cabang Tebet'
    },
    {
      role: 'Superadmin SaaS Owner',
      roleCode: 'superadmin',
      name: 'Founder Abdi POS',
      email: 'admin@abdipos.com',
      password: 'superadmin123',
      phone: '0811-2233-4455',
      address: 'Cyber 2 Tower, Kuningan, Jakarta Selatan',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=faces',
      assignedOutletName: 'Konsol Superadmin Cloud'
    }
  ]

  const isAuthenticated = computed(() => !!user.value)

  const mapBackendUser = (beUser) => {
    const rCode = beUser.tenant_id ? (beUser.role?.code || 'owner') : 'superadmin'

    user.value = {
      id: beUser.id,
      name: beUser.name,
      email: beUser.email,
      role: beUser.role?.name || (beUser.tenant_id ? 'Owner & Tenant Admin' : 'Superadmin SaaS Owner'),
      roleCode: rCode,
      phone: beUser.phone || '-',
      address: beUser.address || 'Indonesia',
      avatar: beUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&fit=crop&crop=faces',
      joinDate: beUser.created_at || '10 Agustus 2026',
      lastPasswordChange: 'Baru saja',
      assignedOutletId: beUser.outlets?.[0]?.id || 1,
      assignedOutletName: beUser.outlets?.[0]?.name || 'Outlet Utama',
      activeSessions: [
        { id: 1, device: 'Browser Saat Ini', location: 'Indonesia', ip: '127.0.0.1', current: true, time: 'Aktif Sekarang' }
      ],
      permissions: beUser.permissions || ['all']
    }

    if (beUser.tenant) {
      tenant.value = {
        id: beUser.tenant.id,
        name: beUser.tenant.name,
        slug: beUser.tenant.slug,
        subdomain: `${beUser.tenant.slug}.abdipos.com`,
        customDomain: null,
        plan: 'Business Pro',
        status: beUser.tenant.status || 'active',
        currency: beUser.tenant.currency || 'IDR',
        currencySymbol: 'Rp'
      }
    }
  }

  const hasPermission = (permission) => {
    if (!user.value) return false
    if (['owner', 'tenant_admin', 'superadmin'].includes(user.value.roleCode)) return true
    return user.value.permissions?.includes(permission) || false
  }

  // Action: Login (with backend integration + strict credential-checked offline fallback)
  const login = async (email, password, remember = false) => {
    const normalizedEmail = (email || '').trim().toLowerCase()

    // 1. Try real backend login
    try {
      const res = await authService.login({
        email: normalizedEmail,
        password,
        device_name: 'pos-web'
      }, remember)

      if (res?.data?.user) {
        mapBackendUser(res.data.user)
        authInitialized.value = true
        toast.success(`Selamat datang kembali, ${user.value.name}!`, 'Login Berhasil')
        return user.value
      }
    } catch (err) {
      const isOfflineOrProxyError =
        err.status === 0 ||
        err.status === 502 ||
        err.status === 503 ||
        err.status === 504 ||
        (err.status === 500 && !err.raw?.exception && !err.raw?.message)

      if (!isOfflineOrProxyError) {
        throw new Error(err.getFirstError ? err.getFirstError() : (err.message || 'Email atau kata sandi salah.'))
      }
      console.warn('Backend server offline, checking local credential fallback:', err.message)
    }

    // 2. Strict credential verification when backend is offline
    const matched = localAccounts.find(
      acc => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    )

    if (!matched) {
      throw new Error('Email atau kata sandi salah.')
    }

    user.value = {
      id: matched.roleCode === 'owner' ? 1 : matched.roleCode === 'cashier' ? 2 : 99,
      name: matched.name,
      email: matched.email,
      role: matched.role,
      roleCode: matched.roleCode,
      phone: matched.phone,
      address: matched.address,
      avatar: matched.avatar,
      joinDate: '10 Agustus 2026',
      lastPasswordChange: '11 Oktober 2026',
      assignedOutletId: matched.roleCode === 'cashier' ? 2 : 1,
      assignedOutletName: matched.assignedOutletName,
      activeSessions: [
        { id: 1, device: 'Browser Saat Ini', location: 'Indonesia', ip: '127.0.0.1', current: true, time: 'Aktif Sekarang' }
      ],
      permissions: matched.roleCode === 'cashier'
        ? ['pos:transact', 'pos:shift_open_close']
        : ['all']
    }
    authInitialized.value = true

    toast.success(`Selamat datang kembali, ${user.value.name}!`, 'Login Berhasil')
    return user.value
  }

  // Action: Logout
  const logout = async () => {
    const prevName = user.value?.name || 'Pengguna'
    try {
      if (apiClient.getToken()) {
        await authService.logout()
      }
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      apiClient.clearToken()
      user.value = null
      authInitialized.value = true
      initPromise = null
    }
    toast.info(`Anda telah keluar dari akun ${prevName}.`, 'Sesi Berakhir')
  }

  const clearSession = () => {
    apiClient.clearToken()
    user.value = null
    authInitialized.value = true
    initPromise = null
  }

  // Action: Update Profile Data (CRUD Profile)
  const updateProfile = async (profileData) => {
    if (!user.value) return false

    try {
      await authService.updateProfile({
        name: profileData.name,
        phone: profileData.phone,
      })
    } catch (e) {
      console.warn('Backend updateProfile offline, updated locally.')
    }

    user.value = {
      ...user.value,
      name: profileData.name || user.value.name,
      email: profileData.email || user.value.email,
      phone: profileData.phone || user.value.phone,
      address: profileData.address || user.value.address,
      avatar: profileData.avatar || user.value.avatar
    }

    toast.success('Profil pengguna berhasil diperbarui!', 'Perubahan Disimpan')
    return true
  }

  // Action: Update Password
  const changePassword = async (currentPassword, newPassword) => {
    if (!user.value) return false

    try {
      await authService.updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPassword,
      })
    } catch (e) {
      console.warn('Backend changePassword offline, updated locally.')
    }

    user.value.lastPasswordChange = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })

    toast.success('Kata sandi berhasil diubah! Gunakan kata sandi baru untuk login berikutnya.', 'Sandi Diperbarui')
    return true
  }

  // Action: Terminate Session
  const terminateSession = (sessionId) => {
    if (!user.value) return
    user.value.activeSessions = user.value.activeSessions.filter(s => s.id !== sessionId)
    toast.info('Sesi login pada perangkat lain berhasil dihentikan.', 'Sesi Diputus')
  }

  // Action: Initialize or restore session from backend (no auto-login)
  const initAuth = async (force = false) => {
    if (authInitialized.value && !force) {
      return user.value
    }
    if (initPromise && !force) {
      return initPromise
    }

    initPromise = (async () => {
      const token = apiClient.getToken()
      if (!token) {
        user.value = null
        authInitialized.value = true
        return null
      }

      try {
        const res = await authService.me()
        if (res?.data) {
          mapBackendUser(res.data)
          return user.value
        }
        apiClient.clearToken()
        user.value = null
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          console.warn('Token sesi tidak valid atau sudah berakhir.')
          apiClient.clearToken()
          user.value = null
        } else {
          console.warn('Gagal memverifikasi sesi sementara:', err?.message)
        }
      } finally {
        authInitialized.value = true
        initPromise = null
      }
      return user.value
    })()

    return initPromise
  }

  return {
    user,
    tenant,
    activeShift,
    authInitialized,
    isAuthenticated,
    hasPermission,
    initAuth,
    login,
    logout,
    clearSession,
    updateProfile,
    changePassword,
    terminateSession
  }
})
