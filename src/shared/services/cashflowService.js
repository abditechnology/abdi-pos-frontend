import apiClient from './apiClient'

export const cashflowService = {
  // ---- Categories -----------------------------------------------------------
  async getCategories(params = {}) {
    return await apiClient.get('/tenant/cashflow/categories', params)
  },

  async createCategory(data) {
    return await apiClient.post('/tenant/cashflow/categories', data)
  },

  async updateCategory(id, data) {
    return await apiClient.put(`/tenant/cashflow/categories/${id}`, data)
  },

  async deleteCategory(id) {
    return await apiClient.delete(`/tenant/cashflow/categories/${id}`)
  },

  // ---- Transactions (Ledger) -----------------------------------------------
  async getTransactions(params = {}) {
    return await apiClient.get('/tenant/cashflow/transactions', params)
  },

  async getTransaction(id) {
    return await apiClient.get(`/tenant/cashflow/transactions/${id}`)
  },

  async createTransaction(data) {
    return await apiClient.post('/tenant/cashflow/transactions', data)
  },

  async deleteTransaction(id) {
    return await apiClient.delete(`/tenant/cashflow/transactions/${id}`)
  },

  // ---- Summary & Financial Reports -----------------------------------------
  async getSummary(params = {}) {
    return await apiClient.get('/tenant/cashflow/summary', params)
  },

  async getProfitLoss(params = {}) {
    return await apiClient.get('/tenant/cashflow/profit-loss', params)
  },
}

export default cashflowService
