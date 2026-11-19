import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from '../../../shared/composables/useToast'
import { cashflowService } from '../../../shared/services/cashflowService'

export const useCashflowStore = defineStore('cashflow', () => {
  const toast = useToast()

  // State
  const transactions = ref([])
  const categories = ref([])
  const summary = ref(null)
  const profitLoss = ref(null)

  const isLoading = ref(false)
  const isLoadingSummary = ref(false)
  const isLoadingProfitLoss = ref(false)
  const isSubmitting = ref(false)

  const pagination = ref({
    currentPage: 1,
    lastPage: 1,
    total: 0,
    perPage: 15,
  })

  const filters = ref({
    outlet_id: null,
    type: 'all',
    category_id: 'all',
    payment_method: 'all',
    source: 'all',
    from: '',
    to: '',
    search: '',
  })

  // Getters
  const inCategories = computed(() => categories.value.filter(c => c.type === 'in'))
  const outCategories = computed(() => categories.value.filter(c => c.type === 'out'))

  const currentCashDrawerBalance = computed(() => {
    return summary.value?.cash_drawer?.current_balance ?? 0
  })

  const totalInflow = computed(() => {
    return summary.value?.total_in ?? 0
  })

  const totalOutflow = computed(() => {
    return summary.value?.total_out ?? 0
  })

  const netCashflow = computed(() => {
    return summary.value?.net_cashflow ?? (totalInflow.value - totalOutflow.value)
  })

  const netProfit = computed(() => {
    return profitLoss.value?.net_profit?.amount ?? 0
  })

  // ---- Actions -------------------------------------------------------------

  /**
   * Fetch all categories (default & custom)
   */
  async function fetchCategories(params = {}) {
    try {
      const res = await cashflowService.getCategories(params)
      if (res?.data && Array.isArray(res.data)) {
        categories.value = res.data
      }
    } catch (e) {
      console.warn('Failed to fetch cashflow categories:', e.message)
    }
    return categories.value
  }

  /**
   * Fetch ledger transactions with active filters
   */
  async function fetchTransactions(customParams = {}) {
    isLoading.value = true
    try {
      const queryParams = {
        ...customParams,
      }

      if (filters.value.outlet_id) queryParams.outlet_id = filters.value.outlet_id
      if (filters.value.type && filters.value.type !== 'all') queryParams.type = filters.value.type
      if (filters.value.category_id && filters.value.category_id !== 'all') queryParams.category_id = filters.value.category_id
      if (filters.value.payment_method && filters.value.payment_method !== 'all') queryParams.payment_method = filters.value.payment_method
      if (filters.value.source && filters.value.source !== 'all') queryParams.source = filters.value.source
      if (filters.value.from) queryParams.from = filters.value.from
      if (filters.value.to) queryParams.to = filters.value.to
      if (filters.value.search) queryParams.search = filters.value.search

      const res = await cashflowService.getTransactions(queryParams)

      if (res?.data && Array.isArray(res.data)) {
        transactions.value = res.data
      }

      if (res?.meta) {
        pagination.value = {
          currentPage: res.meta.current_page || 1,
          lastPage: res.meta.last_page || 1,
          total: res.meta.total || 0,
          perPage: res.meta.per_page || 15,
        }
      }
    } catch (e) {
      console.warn('Failed to fetch cash transactions:', e.message)
    } finally {
      isLoading.value = false
    }
    return transactions.value
  }

  /**
   * Fetch cashflow summary & cash drawer balance
   */
  async function fetchSummary(customParams = {}) {
    isLoadingSummary.value = true
    try {
      const queryParams = { ...customParams }
      if (filters.value.outlet_id) queryParams.outlet_id = filters.value.outlet_id
      if (filters.value.from) queryParams.from = filters.value.from
      if (filters.value.to) queryParams.to = filters.value.to

      const res = await cashflowService.getSummary(queryParams)
      if (res?.data) {
        summary.value = res.data
      }
    } catch (e) {
      console.warn('Failed to fetch cashflow summary:', e.message)
    } finally {
      isLoadingSummary.value = false
    }
    return summary.value
  }

  /**
   * Fetch Profit & Loss statement
   */
  async function fetchProfitLoss(customParams = {}) {
    isLoadingProfitLoss.value = true
    try {
      const queryParams = { ...customParams }
      if (filters.value.outlet_id) queryParams.outlet_id = filters.value.outlet_id
      if (filters.value.from) queryParams.from = filters.value.from
      if (filters.value.to) queryParams.to = filters.value.to

      const res = await cashflowService.getProfitLoss(queryParams)
      if (res?.data) {
        profitLoss.value = res.data
      }
    } catch (e) {
      console.warn('Failed to fetch profit and loss:', e.message)
    } finally {
      isLoadingProfitLoss.value = false
    }
    return profitLoss.value
  }

  /**
   * Fetch all data at once (categories, transactions, summary, profit & loss)
   */
  async function fetchAllData() {
    await Promise.allSettled([
      fetchCategories(),
      fetchTransactions(),
      fetchSummary(),
      fetchProfitLoss(),
    ])
  }

  /**
   * Record a new manual transaction (cash in / cash out)
   */
  async function createTransaction(payload) {
    isSubmitting.value = true
    try {
      const res = await cashflowService.createTransaction(payload)
      toast.success(
        payload.type === 'in'
          ? 'Pemasukan berhasil dicatat ke buku kas!'
          : 'Pengeluaran berhasil dicatat ke buku kas!',
        'Transaksi Berhasil'
      )
      // Refresh transactions and summary
      await Promise.allSettled([
        fetchTransactions(),
        fetchSummary(),
        fetchProfitLoss(),
      ])
      return res?.data
    } catch (e) {
      console.error('Failed to create cash transaction:', e)
      toast.error(e.message || 'Gagal mencatat transaksi kas.', 'Gagal')
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  /**
   * Delete a manual transaction
   */
  async function deleteTransaction(id) {
    try {
      await cashflowService.deleteTransaction(id)
      toast.info('Pencatatan kas berhasil dihapus/dibatalkan.', 'Dihapus')
      // Remove locally or refresh
      transactions.value = transactions.value.filter(t => t.id !== id)
      await Promise.allSettled([
        fetchSummary(),
        fetchProfitLoss(),
      ])
      return true
    } catch (e) {
      console.error('Failed to delete cash transaction:', e)
      toast.error(e.message || 'Gagal menghapus transaksi.', 'Gagal')
      return false
    }
  }

  /**
   * Category CRUD
   */
  async function createCategory(data) {
    try {
      const res = await cashflowService.createCategory(data)
      toast.success(`Kategori "${data.name}" berhasil dibuat!`, 'Kategori Dibuat')
      if (res?.data) {
        categories.value.push(res.data)
      } else {
        await fetchCategories()
      }
      return res?.data
    } catch (e) {
      console.error('Failed to create category:', e)
      toast.error(e.message || 'Gagal membuat kategori.', 'Gagal')
      throw e
    }
  }

  async function updateCategory(id, data) {
    try {
      const res = await cashflowService.updateCategory(id, data)
      toast.success('Kategori berhasil diperbarui.', 'Diperbarui')
      const index = categories.value.findIndex(c => c.id === id)
      if (index !== -1 && res?.data) {
        categories.value[index] = res.data
      } else {
        await fetchCategories()
      }
      return res?.data
    } catch (e) {
      console.error('Failed to update category:', e)
      toast.error(e.message || 'Gagal memperbarui kategori.', 'Gagal')
      throw e
    }
  }

  async function deleteCategory(id) {
    try {
      await cashflowService.deleteCategory(id)
      toast.info('Kategori berhasil dihapus.', 'Kategori Dihapus')
      categories.value = categories.value.filter(c => c.id !== id)
      return true
    } catch (e) {
      console.error('Failed to delete category:', e)
      toast.error(e.message || 'Gagal menghapus kategori.', 'Gagal')
      return false
    }
  }

  return {
    // State
    transactions,
    categories,
    summary,
    profitLoss,
    isLoading,
    isLoadingSummary,
    isLoadingProfitLoss,
    isSubmitting,
    pagination,
    filters,

    // Getters
    inCategories,
    outCategories,
    currentCashDrawerBalance,
    totalInflow,
    totalOutflow,
    netCashflow,
    netProfit,

    // Actions
    fetchCategories,
    fetchTransactions,
    fetchSummary,
    fetchProfitLoss,
    fetchAllData,
    createTransaction,
    deleteTransaction,
    createCategory,
    updateCategory,
    deleteCategory,
  }
})
