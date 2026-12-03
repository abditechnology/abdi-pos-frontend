import apiClient from './apiClient'

export const settingsService = {
  /**
   * Fetch current tenant business settings
   */
  async getSettings() {
    return await apiClient.get('/tenant/settings')
  },

  /**
   * Update tenant business settings (supports FormData for logo upload)
   */
  async updateSettings(payload) {
    return await apiClient.post('/tenant/settings', payload)
  }
}

export default settingsService
