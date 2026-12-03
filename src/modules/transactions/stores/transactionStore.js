import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { shiftService } from '../../../shared/services/shiftService'
import { orderService } from '../../../shared/services/orderService'
import { useOutletStore } from '../../../shared/stores/outletStore'
import { useSettingsStore, formatInvoicePreview } from '../../settings/stores/settingsStore'

export const useTransactionStore = defineStore('transaction', () => {
  const transactions = ref([])

  const shifts = ref([
    {
      id: 'shift-102',
      outletId: 'out-01',
      cashierId: 'usr-02',
      cashierName: 'Ahmad Faiz',
      openedAt: '2026-10-25 08:00:00',
      closedAt: null,
      startingCash: 200000,
      expectedCash: 270000,
      actualCash: null,
      cashDifference: 0,
      status: 'OPEN',
      notes: 'Shift Pagi - Kasir Utama'
    },
    {
      id: 'shift-101',
      outletId: 'out-01',
      cashierId: 'usr-03',
      cashierName: 'Rian Hidayat',
      openedAt: '2026-10-24 15:00:00',
      closedAt: '2026-10-24 23:00:00',
      startingCash: 200000,
      expectedCash: 1850000,
      actualCash: 1850000,
      cashDifference: 0,
      status: 'CLOSED',
      notes: 'Shift Malam - Transaksi ramai, kas pas'
    },
    {
      id: 'shift-100',
      outletId: 'out-02',
      cashierId: 'usr-04',
      cashierName: 'Dina Lestari',
      openedAt: '2026-10-24 10:00:00',
      closedAt: '2026-10-24 18:00:00',
      startingCash: 150000,
      expectedCash: 1420000,
      actualCash: 1415000,
      cashDifference: -5000,
      status: 'CLOSED',
      notes: 'Selisih Rp 5.000 karena kekurangan kembalian receh'
    }
  ])

  // Getters
  const totalPaidRevenue = computed(() => {
    return transactions.value
      .filter(t => t.status === 'PAID')
      .reduce((sum, t) => sum + t.total, 0)
  })

  const currentActiveShift = computed(() => {
    return shifts.value.find(s => s.status === 'OPEN') || null
  })

  // Actions
  async function fetchShifts(params = {}) {
    try {
      const res = await shiftService.getShifts(params)
      if (res?.data && Array.isArray(res.data)) {
        shifts.value = res.data.map(s => ({
          id: s.id,
          outletId: s.outlet_id,
          outletName: s.outlet_name,
          cashierId: s.user_id,
          cashierName: s.cashier_name,
          openedAt: s.opened_at,
          closedAt: s.closed_at,
          startingCash: s.starting_cash,
          expectedCash: s.expected_cash,
          actualCash: s.actual_cash,
          cashDifference: s.difference || 0,
          status: s.status ? s.status.toUpperCase() : 'OPEN',
          notes: s.notes
        }))
      }
    } catch (e) {
      console.warn('Backend fetchShifts offline, using local shift data.')
    }
    return shifts.value
  }

  async function fetchTransactions(params = {}) {
    try {
      const res = await orderService.getOrders(params)
      if (res?.data && Array.isArray(res.data)) {
        transactions.value = res.data.map(order => {
          const items = Array.isArray(order.items)
            ? order.items.map(it => ({
                name: it.product_name || it.product?.name || `Item #${it.product_id}`,
                qty: it.quantity,
                price: it.unit_price,
                subtotal: it.subtotal
              }))
            : []
          const payment = order.payments?.[0]
          return {
            id: order.id,
            invoiceNumber: order.order_number,
            outletId: order.outlet_id,
            outletName: order.outlet?.name || 'Martabak & Terang Bulan Nusantara',
            cashierName: order.cashier?.name || 'Kasir',
            customerName: order.customer?.name || 'Pelanggan Umum',
            customerPhone: order.customer?.phone || '-',
            date: order.created_at ? String(order.created_at).replace('T', ' ').slice(0, 19) : '',
            items,
            subtotal: Number(order.subtotal) || 0,
            tax: Number(order.tax_amount) || 0,
            discount: Number(order.discount_amount) || 0,
            total: Number(order.total_amount) || 0,
            paymentMethod: payment?.method ? payment.method.toUpperCase() : 'CASH',
            amountPaid: Number(order.paid_amount) || Number(order.total_amount) || 0,
            change: Number(order.change_amount) || 0,
            status: order.status === 'cancelled' || order.status === 'void' ? 'VOID' : 'PAID',
            notes: order.notes || ''
          }
        })
      }
    } catch (e) {
      console.warn('Backend fetchTransactions offline, using local data.')
    }
    return transactions.value
  }

  async function fetchCurrentShift(params = {}) {
    try {
      const res = await shiftService.getCurrentShift(params)
      if (res?.data) {
        const s = res.data
        const mapped = {
          id: s.id,
          outletId: s.outlet_id,
          outletName: s.outlet_name,
          cashierId: s.user_id,
          cashierName: s.cashier_name,
          openedAt: s.opened_at,
          closedAt: s.closed_at,
          startingCash: s.starting_cash,
          expectedCash: s.expected_cash,
          actualCash: s.actual_cash,
          cashDifference: s.difference || 0,
          status: s.status ? s.status.toUpperCase() : 'OPEN',
          notes: s.notes
        }
        const existingIdx = shifts.value.findIndex(item => item.id === s.id)
        if (existingIdx !== -1) {
          shifts.value[existingIdx] = mapped
        } else {
          shifts.value.unshift(mapped)
        }
        return mapped
      }
    } catch (e) {
      console.warn('Backend fetchCurrentShift offline, using local active shift.')
    }
    return currentActiveShift.value
  }

  async function addTransaction(txData) {
    let createdOrder = null
    try {
      const outletId = Number(txData.outletId) || 1
      const orderPayload = {
        outlet_id: outletId,
        customer_id: txData.customerId ? Number(txData.customerId) : null,
        items: txData.items.map(item => ({
          product_id: Number(item.productId || item.id),
          quantity: Number(item.qty),
          unit_price: Number(item.price),
        })),
        notes: txData.notes || 'Kasir POS',
      }
      if (txData.taxRate !== undefined) {
        orderPayload.tax_rate = Number(txData.taxRate)
      }
      if (txData.serviceChargeRate !== undefined) {
        orderPayload.service_charge_rate = Number(txData.serviceChargeRate)
      }
      const res = await orderService.createOrder(orderPayload)
      if (res?.data?.id) {
        createdOrder = res.data
        try {
          const methodMap = {
            'TUNAI': 'cash',
            'CASH': 'cash',
            'QRIS': 'qris',
            'DEBIT': 'card',
            'CARD': 'card',
            'TRANSFER': 'transfer',
            'EWALLET': 'ewallet'
          }
          const method = methodMap[String(txData.paymentMethod || 'CASH').toUpperCase()] || 'cash'
          await orderService.addPayment(createdOrder.id, {
            method: method,
            amount: Number(txData.amountPaid) || Number(txData.total) || Number(createdOrder.total_amount)
          })
        } catch (payErr) {
          console.warn('Backend addPayment failed:', payErr)
        }
      }
    } catch (e) {
      console.warn('Backend createOrder offline, stored locally:', e.message)
    }

    const settingsStore = useSettingsStore()
    const outletStore = useOutletStore()
    const outletCode = outletStore.outlets?.find(o => o.id === Number(txData.outletId))?.code || outletStore.currentOutlet?.code || 'POS'

    const newTx = {
      id: createdOrder?.id || `tx-${Date.now()}`,
      invoiceNumber: createdOrder?.order_number || formatInvoicePreview(settingsStore.settings.invoiceFormat, transactions.value.length + 1, outletCode),
      date: new Date().toISOString().replace('T', ' ').slice(0, 19),
      status: 'PAID',
      ...txData
    }
    transactions.value.unshift(newTx)
    return newTx
  }

  async function voidTransaction(txId, reason, cashier) {
    try {
      await orderService.voidOrder(txId, { reason })
    } catch (e) {
      console.warn('Backend voidOrder offline, voided locally.')
    }

    const tx = transactions.value.find(t => t.id === txId)
    if (tx) {
      tx.status = 'VOID'
      tx.voidReason = reason || 'Dibatalkan oleh kasir'
      tx.voidedBy = cashier || 'Kasir Operasional'
      return true
    }
    return false
  }

  async function openShift({ outletId, cashierId, cashierName, startingCash, notes }) {
    let createdShift = null
    try {
      const res = await shiftService.openShift({
        outlet_id: Number(outletId) || 1,
        starting_cash: Number(startingCash) || 0,
        notes: notes || 'Shift baru dibuka'
      })
      if (res?.data?.id) {
        createdShift = res.data
      }
    } catch (e) {
      console.warn('Backend openShift offline, opening locally:', e.message)
    }

    const newShift = {
      id: createdShift?.id || `shift-${Date.now()}`,
      outletId: createdShift?.outlet_id || outletId,
      outletName: createdShift?.outlet_name || 'Outlet Utama',
      cashierId: createdShift?.user_id || cashierId,
      cashierName: createdShift?.cashier_name || cashierName,
      openedAt: createdShift?.opened_at || new Date().toISOString().replace('T', ' ').slice(0, 19),
      closedAt: null,
      startingCash: Number(startingCash) || 0,
      expectedCash: Number(startingCash) || 0,
      actualCash: null,
      cashDifference: 0,
      status: 'OPEN',
      notes: notes || 'Shift baru dibuka'
    }
    shifts.value.unshift(newShift)
    return newShift
  }

  async function closeShift({ shiftId, actualCash, notes }) {
    try {
      await shiftService.closeShift(shiftId, {
        actual_cash: Number(actualCash),
        notes: notes || null
      })
    } catch (e) {
      console.warn('Backend closeShift offline, closing locally:', e.message)
    }

    const shift = shifts.value.find(s => s.id === shiftId)
    if (shift) {
      shift.closedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
      shift.actualCash = Number(actualCash)
      shift.cashDifference = shift.actualCash - shift.expectedCash
      shift.status = 'CLOSED'
      if (notes) shift.notes = notes
      return shift
    }
    return null
  }

  return {
    transactions,
    shifts,
    totalPaidRevenue,
    currentActiveShift,
    fetchTransactions,
    fetchShifts,
    fetchCurrentShift,
    addTransaction,
    voidTransaction,
    openShift,
    closeShift
  }
})
