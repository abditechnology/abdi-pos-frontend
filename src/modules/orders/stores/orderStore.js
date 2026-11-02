import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { orderService } from '@/shared/services/orderService'

export const useOrderStore = defineStore('orders', () => {
  const tables = ref([
    { id: 'tbl-1', number: 'Meja 01', capacity: 2, area: 'Indoor AC', status: 'AVAILABLE' },
    { id: 'tbl-2', number: 'Meja 02', capacity: 4, area: 'Indoor AC', status: 'AVAILABLE' },
    { id: 'tbl-3', number: 'Meja 03', capacity: 4, area: 'Indoor AC', status: 'AVAILABLE' },
    { id: 'tbl-4', number: 'Meja 04', capacity: 6, area: 'Outdoor / Smoking', status: 'AVAILABLE' },
    { id: 'tbl-5', number: 'Meja 05', capacity: 2, area: 'Outdoor / Smoking', status: 'AVAILABLE' },
    { id: 'tbl-6', number: 'Meja VIP 01', capacity: 10, area: 'VIP Room', status: 'AVAILABLE' }
  ])

  const orders = ref([])

  const isLoading = ref(false)

  function mapOrderFromBackend(o) {
    let kdsStatus = 'PENDING'
    const s = (o.status || '').toLowerCase()
    if (s === 'processing') kdsStatus = 'COOKING'
    else if (s === 'ready') kdsStatus = 'READY'
    else if (s === 'completed') kdsStatus = 'COMPLETED'
    else if (s === 'cancelled' || s === 'refunded') kdsStatus = 'CANCELLED'

    const items = Array.isArray(o.items)
      ? o.items.map(it => ({
          name: it.product_name || it.product?.name || `Item #${it.product_id}`,
          qty: it.quantity || 1,
          price: it.unit_price || 0,
          notes: it.notes || ''
        }))
      : []

    return {
      id: o.id,
      orderNumber: o.order_number || `ORD-${o.id}`,
      tableNumber: o.table_number || (o.notes?.includes('Meja') ? o.notes : 'Take Away / POS'),
      customerName: o.customer?.name || 'Pelanggan Umum (Walk-in)',
      customerPhone: o.customer?.phone || '-',
      time: o.created_at ? new Date(o.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : 'Hari ini',
      items: items.length > 0 ? items : [{ name: 'Pesanan POS', qty: 1, price: o.total_amount, notes: '' }],
      total: Number(o.total_amount) || 0,
      paymentStatus: (Number(o.paid_amount) >= Number(o.total_amount)) ? 'PAID' : 'UNPAID',
      status: kdsStatus,
      notes: o.notes || ''
    }
  }

  async function fetchOrders() {
    isLoading.value = true
    try {
      const res = await orderService.getOrders({ per_page: 50 })
      if (res?.data && Array.isArray(res.data)) {
        orders.value = res.data.map(mapOrderFromBackend)
      }
    } catch (err) {
      console.warn('Backend fetchOrders offline, using local orders.')
    } finally {
      isLoading.value = false
    }
    return orders.value
  }

  // Getters
  const pendingOrders = computed(() => orders.value.filter(o => o.status === 'PENDING'))
  const cookingOrders = computed(() => orders.value.filter(o => o.status === 'COOKING'))
  const readyOrders = computed(() => orders.value.filter(o => o.status === 'READY'))
  const completedOrders = computed(() => orders.value.filter(o => o.status === 'COMPLETED'))

  // Actions
  async function updateOrderStatus(orderId, newStatus) {
    const order = orders.value.find(o => o.id === orderId)
    if (order) {
      order.status = newStatus
    }

    try {
      let backendStatus = 'pending'
      if (newStatus === 'COOKING') backendStatus = 'processing'
      else if (newStatus === 'READY') backendStatus = 'processing'
      else if (newStatus === 'COMPLETED') backendStatus = 'completed'
      else if (newStatus === 'CANCELLED') backendStatus = 'cancelled'

      await orderService.updateOrderStatus(orderId, backendStatus)
    } catch (err) {
      console.warn('Backend updateOrderStatus failed, using local status update:', err)
    }

    return true
  }

  function addTable(tableData) {
    const newTbl = {
      id: `tbl-${Date.now()}`,
      status: 'AVAILABLE',
      ...tableData
    }
    tables.value.push(newTbl)
    return newTbl
  }

  function updateTable(tableId, tableData) {
    const idx = tables.value.findIndex(t => t.id === tableId)
    if (idx !== -1) {
      tables.value[idx] = { ...tables.value[idx], ...tableData }
      return tables.value[idx]
    }
    return null
  }

  function deleteTable(tableId) {
    const idx = tables.value.findIndex(t => t.id === tableId)
    if (idx !== -1) {
      tables.value.splice(idx, 1)
      return true
    }
    return false
  }

  return {
    tables,
    orders,
    isLoading,
    fetchOrders,
    pendingOrders,
    cookingOrders,
    readyOrders,
    completedOrders,
    updateOrderStatus,
    addTable,
    updateTable,
    deleteTable
  }
})
