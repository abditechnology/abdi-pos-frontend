import apiClient from './apiClient'

export const inventoryService = {
  /**
   * Get current stock levels per outlet
   */
  async getStock(params = {}, options = {}) {
    return await apiClient.get('/tenant/stock', params, options)
  },

  /**
   * Get single stock/material detail by ID
   */
  async getMaterial(id) {
    return await apiClient.get(`/tenant/stock/${id}`)
  },

  /**
   * Create new raw material / inventory item
   */
  async createMaterial(data) {
    return await apiClient.post('/tenant/stock', data)
  },

  /**
   * Update material / stock balance details
   */
  async updateMaterial(id, data) {
    return await apiClient.put(`/tenant/stock/${id}`, data)
  },

  /**
   * Delete material / stock balance
   */
  async deleteMaterial(id) {
    return await apiClient.delete(`/tenant/stock/${id}`)
  },

  /**
   * Get audit log of inventory movements (in, out, transfer, adjustment)
   */
  async getMovements(params = {}) {
    return await apiClient.get('/tenant/stock/movements', params)
  },

  /**
   * Adjust stock manually (e.g., waste, damage, correction)
   */
  async adjustStock(data) {
    return await apiClient.post('/tenant/stock/adjust', data)
  },

  /**
   * Submit physical stock opname count
   */
  async opnameStock(data) {
    return await apiClient.post('/tenant/stock/opname', data)
  },
}

export default inventoryService
