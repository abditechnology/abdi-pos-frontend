import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { customerService } from '../../../shared/services/customerService'

export const useCustomerStore = defineStore('customers', () => {
  const customers = ref([])

  function calculateTier(points = 0) {
    if (points >= 1000) return 'PLATINUM'
    if (points >= 500) return 'GOLD'
    if (points >= 200) return 'SILVER'
    return 'BRONZE'
  }

  // Getters
  const totalPointsCirculating = computed(() => {
    return customers.value.reduce((sum, c) => sum + (c.points || 0), 0)
  })

  // Actions
  async function fetchCustomers(params = {}) {
    try {
      const res = await customerService.getCustomers(params)
      if (res?.data && Array.isArray(res.data)) {
        customers.value = res.data.map(c => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          email: c.email,
          birth_date: c.birth_date ? String(c.birth_date).slice(0, 10) : '',
          referred_by_customer_id: c.referred_by_customer_id || null,
          referred_by_code: c.referred_by_code || '',
          tier: calculateTier(Number(c.points) || 0),
          points: Number(c.points) || 0,
          totalSpent: Number(c.total_spent) || 0,
          totalVisits: Number(c.total_visits) || 0,
          lastVisit: c.last_visit || (c.created_at ? String(c.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
          referralCode: c.referral_code || ''
        }))
      }
    } catch (e) {
      console.warn('Backend fetchCustomers offline, using local customer data.')
    }
    return customers.value
  }

  async function addCustomer(data) {
    let created = null
    const payload = {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      birth_date: data.birth_date || null,
      referred_by_customer_id: data.referred_by_customer_id ? Number(data.referred_by_customer_id) : null,
      points: Number(data.points) || 0
    }

    try {
      const res = await customerService.createCustomer(payload)
      if (res?.data?.id) {
        created = res.data
      }
    } catch (e) {
      console.warn('Backend createCustomer offline, saved locally.')
    }

    const newCust = {
      id: created?.id || `cust-${Date.now()}`,
      name: created?.name || data.name,
      phone: created?.phone || data.phone,
      email: created?.email || data.email,
      birth_date: created?.birth_date ? String(created.birth_date).slice(0, 10) : (data.birth_date || ''),
      referred_by_customer_id: created?.referred_by_customer_id || data.referred_by_customer_id || null,
      referred_by_code: created?.referred_by_code || '',
      points: Number(created?.points ?? data.points) || 0,
      totalSpent: 0,
      totalVisits: 1,
      lastVisit: new Date().toISOString().slice(0, 10),
      referralCode: created?.referral_code || '',
      tier: calculateTier(Number(created?.points ?? data.points) || 0)
    }
    customers.value.unshift(newCust)
    return newCust
  }

  async function updateCustomer(id, data) {
    const payload = {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      birth_date: data.birth_date || null,
      referred_by_customer_id: data.referred_by_customer_id ? Number(data.referred_by_customer_id) : null,
      points: Number(data.points) || 0
    }

    let updated = null
    try {
      const res = await customerService.updateCustomer(id, payload)
      if (res?.data) {
        updated = res.data
      }
    } catch (e) {
      console.warn('Backend updateCustomer offline, updated locally.')
    }

    const idx = customers.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      const referrerId = updated?.referred_by_customer_id ?? data.referred_by_customer_id ?? null
      const matchedReferrer = referrerId
        ? customers.value.find(c => Number(c.id) === Number(referrerId))
        : null

      customers.value[idx] = {
        ...customers.value[idx],
        ...data,
        referred_by_customer_id: referrerId,
        referred_by_code: updated?.referred_by_code ?? matchedReferrer?.referralCode ?? '',
        referralCode: updated?.referral_code ?? customers.value[idx].referralCode,
        tier: calculateTier(Number(updated?.points ?? data.points) || 0)
      }
      return customers.value[idx]
    }
    return null
  }

  async function deleteCustomer(id) {
    try {
      await customerService.deleteCustomer(id)
    } catch (e) {
      console.warn('Backend deleteCustomer offline, deleted locally.')
    }

    const idx = customers.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      customers.value.splice(idx, 1)
      return true
    }
    return false
  }

  return {
    customers,
    totalPointsCirculating,
    fetchCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer
  }
})
