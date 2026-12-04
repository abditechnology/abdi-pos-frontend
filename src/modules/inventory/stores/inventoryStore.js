import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useToast } from '../../../shared/composables/useToast'
import { useOutletStore } from '../../../shared/stores/outletStore'
import { inventoryService } from '../../../shared/services/inventoryService'

export const useInventoryStore = defineStore('inventory', () => {
  const toast = useToast()
  const outletStore = useOutletStore()

  const rawMaterials = ref([])
  const isLoading = ref(false)

  // Getters scoped to current outlet or all
  const scopedMaterials = computed(() => {
    if (!outletStore.currentOutletId) return rawMaterials.value
    return rawMaterials.value.filter(m => m.outletId === outletStore.currentOutletId || !m.outletId)
  })

  const totalValue = computed(() => {
    return scopedMaterials.value.reduce((acc, m) => acc + (m.stock * m.costPerUnit), 0)
  })

  const lowStockCount = computed(() => {
    return scopedMaterials.value.filter(m => m.stock <= m.minStock).length
  })

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Baru saja'
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateStr
    }
  }

  // Actions
  const fetchStock = async (params = {}, options = {}) => {
    const { silent = false } = options
    isLoading.value = true
    try {
      const queryParams = { per_page: 100, ...params }
      if (outletStore.currentOutletId) {
        queryParams.outlet_id = outletStore.currentOutletId
      }

      const res = await inventoryService.getStock(
        queryParams,
        silent ? { suppressForbiddenEvent: true } : {}
      )
      const list = res?.data || (Array.isArray(res) ? res : [])

      if (Array.isArray(list)) {
        rawMaterials.value = list.map(m => ({
          id: m.id,
          productId: m.product_id || m.product?.id || m.id,
          name: m.name || m.product?.name || 'Tanpa Nama',
          sku: m.sku || m.product?.sku || '-',
          category: m.category || m.product?.category || 'Bahan Utama',
          categoryId: m.category_id || m.product?.category_id || null,
          stock: Number(m.stock ?? m.quantity ?? 0),
          minStock: Number(m.min_stock ?? m.min_quantity ?? 10),
          unit: m.unit || m.product?.unit || 'Kg',
          costPerUnit: Number(m.cost_per_unit ?? m.product?.cost_per_unit ?? 0),
          outletId: m.outlet_id || outletStore.currentOutletId,
          lastUpdated: formatDate(m.updated_at)
        }))
      }
    } catch (e) {
      if (!silent) {
        console.error('Gagal mengambil data inventaris dari backend:', e)
        toast.error('Gagal menyinkronkan data stok dari database server.', 'Koneksi Server')
      }
    } finally {
      isLoading.value = false
    }
    return rawMaterials.value
  }

  const createMaterial = async (data) => {
    try {
      const payload = {
        name: data.name,
        sku: data.sku || undefined,
        category: data.category || 'Bahan Utama',
        stock: Number(data.stock) || 0,
        min_stock: Number(data.minStock) || 10,
        unit: data.unit || 'Kg',
        cost_per_unit: Number(data.costPerUnit) || 0,
        outlet_id: data.outletId || outletStore.currentOutletId || 1,
      }

      const res = await inventoryService.createMaterial(payload)
      const createdItem = res?.data || res

      await fetchStock()
      toast.success(`Bahan baku "${data.name}" berhasil didaftarkan ke database!`, 'Bahan Baru Dibuat')
      return createdItem
    } catch (e) {
      console.error('Error createMaterial:', e)
      toast.error(e.response?.data?.message || e.message || 'Gagal menyimpan bahan baru ke database.', 'Gagal Menyimpan')
      throw e
    }
  }

  const updateMaterial = async (id, data) => {
    try {
      const payload = {
        name: data.name,
        sku: data.sku || undefined,
        category: data.category || 'Bahan Utama',
        stock: Number(data.stock) || 0,
        min_stock: Number(data.minStock) || 0,
        unit: data.unit || 'Kg',
        cost_per_unit: Number(data.costPerUnit) || 0,
        outlet_id: data.outletId || outletStore.currentOutletId || 1,
      }

      const res = await inventoryService.updateMaterial(id, payload)
      await fetchStock()
      toast.success(`Data bahan baku "${data.name}" berhasil diperbarui di database.`, 'Bahan Diperbarui')
      return res?.data || res
    } catch (e) {
      console.error('Error updateMaterial:', e)
      toast.error(e.response?.data?.message || e.message || 'Gagal memperbarui bahan baku di database.', 'Gagal Memperbarui')
      throw e
    }
  }

  const deleteMaterial = async (id) => {
    try {
      await inventoryService.deleteMaterial(id)
      await fetchStock()
      toast.info('Bahan baku telah dihapus dari database inventaris.', 'Bahan Dihapus')
      return true
    } catch (e) {
      console.error('Error deleteMaterial:', e)
      toast.error(e.response?.data?.message || e.message || 'Gagal menghapus bahan dari database.', 'Gagal Menghapus')
      throw e
    }
  }

  const adjustStock = async (itemId, actualStock, reason = 'Opname Rutin') => {
    try {
      const item = rawMaterials.value.find(m => m.id === itemId)
      const productId = item?.productId || itemId

      await inventoryService.opnameStock({
        outlet_id: item?.outletId || outletStore.currentOutletId || 1,
        product_id: Number(productId),
        quantity: Number(actualStock),
        notes: reason
      })

      await fetchStock()

      const diff = item ? Number(actualStock) - item.stock : 0
      const diffText = diff > 0 ? `+${diff}` : `${diff}`
      const unit = item?.unit || 'Unit'
      const itemName = item?.name || 'Bahan'

      toast.success(
        `Penyesuaian stok "${itemName}" berhasil disimpan (${diffText} ${unit}). Alasan: ${reason}`,
        'Stock Opname Disimpan'
      )
      return true
    } catch (e) {
      console.error('Error adjustStock:', e)
      toast.error(e.response?.data?.message || e.message || 'Gagal menyimpan penyesuaian stok ke database.', 'Gagal Opname')
      throw e
    }
  }

  return {
    rawMaterials,
    scopedMaterials,
    totalValue,
    lowStockCount,
    isLoading,
    fetchStock,
    adjustStock,
    createMaterial,
    updateMaterial,
    deleteMaterial
  }
})
