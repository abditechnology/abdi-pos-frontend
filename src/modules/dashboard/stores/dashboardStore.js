import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiClient from '../../../shared/services/apiClient'
import { useOutletStore } from '../../../shared/stores/outletStore'
import { useTransactionStore } from '../../transactions/stores/transactionStore'
import { useInventoryStore } from '../../inventory/stores/inventoryStore'

export const WIB_TIMEZONE = 'Asia/Jakarta'

export const parseTimestamp = (input) => {
  if (!input) return null
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : input
  }
  const str = String(input).trim()
  if (!str) return null
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(str) && !str.includes('T')
    ? `${str.replace(' ', 'T')}Z`
    : str
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export const getWibDateKey = (input = new Date()) => {
  const date = parseTimestamp(input)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: WIB_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

export const getWibTimeLabel = (input) => {
  const date = parseTimestamp(input)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: WIB_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date)
}

export const getWibHour = (input) => {
  const label = getWibTimeLabel(input)
  if (!label) return 0
  return parseInt(label.split(':')[0], 10) || 0
}

export const shiftDateKey = (dateKey, deltaDays) => {
  const [y, m, d] = dateKey.split('-').map(Number)
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays))
  return utc.toISOString().slice(0, 10)
}

const getShortDayLabel = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number)
  const utcMidday = new Date(Date.UTC(y, m - 1, d, 5, 0, 0))
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
  return `${dayNames[utcMidday.getUTCDay()]} ${d}`
}

export const useDashboardStore = defineStore('dashboard', () => {
  const outletStore = useOutletStore()
  const transactionStore = useTransactionStore()
  const inventoryStore = useInventoryStore()

  const summaryReport = ref(null)
  const salesReport = ref([])
  const topProductsReport = ref([])
  const isLoading = ref(false)
  const lastSyncedAt = ref(null)

  const numericOutletId = computed(() => {
    const id = Number(outletStore.currentOutletId)
    return Number.isFinite(id) && id > 0 ? id : null
  })

  // Transactions filtered to active branch and paid status
  const scopedTransactions = computed(() => {
    const list = transactionStore.transactions || []
    if (!numericOutletId.value) return list
    return list.filter(t => !t.outletId || Number(t.outletId) === numericOutletId.value)
  })

  const scopedPaidTransactions = computed(() => {
    return scopedTransactions.value.filter(t => t.status === 'PAID')
  })

  const todayPaidTransactions = computed(() => {
    const todayKey = getWibDateKey(new Date())
    return scopedPaidTransactions.value.filter(t => getWibDateKey(t.createdAt || t.date) === todayKey)
  })

  // KPI 1-3: Combine backend report summary with WIB transaction fallback
  const todayTransactionCount = computed(() => {
    const txCount = todayPaidTransactions.value.length
    const reportCount = Number(summaryReport.value?.total_orders ?? -1)
    if (reportCount >= txCount) return reportCount
    return txCount
  })

  const todayRevenue = computed(() => {
    const txCount = todayPaidTransactions.value.length
    const txRev = todayPaidTransactions.value.reduce((sum, t) => sum + (Number(t.total) || 0), 0)
    const reportCount = Number(summaryReport.value?.total_orders ?? -1)
    const reportRev = Number(summaryReport.value?.total_revenue ?? -1)
    if (reportCount >= txCount && reportRev >= 0) return reportRev
    return txRev
  })

  const todayAvgBasket = computed(() => {
    if (todayTransactionCount.value === 0) return 0
    return Math.round(todayRevenue.value / todayTransactionCount.value)
  })

  // KPI 4: Running shift expected cash
  const activeShiftCash = computed(() => {
    const shift = transactionStore.currentActiveShift
    if (!shift) return 0
    return Number(shift.expectedCash ?? shift.startingCash ?? 0)
  })

  const activeShiftCaption = computed(() => {
    const shift = transactionStore.currentActiveShift
    if (!shift) return 'Shift belum dibuka'
    return `Kasir: ${shift.cashierName || 'Kasir'}`
  })

  // Low stock items synced with inventoryStore
  const lowStockItems = computed(() => {
    return (inventoryStore.scopedMaterials || [])
      .filter(m => m.stock <= m.minStock)
      .sort((a, b) => {
        const ratioA = a.minStock > 0 ? a.stock / a.minStock : a.stock
        const ratioB = b.minStock > 0 ? b.stock / b.minStock : b.stock
        return ratioA - ratioB
      })
      .map(m => ({
        id: m.id,
        name: m.name,
        sku: m.sku || '-',
        category: m.category || 'Bahan Utama',
        currentStock: m.stock,
        minStock: m.minStock,
        unit: m.unit || 'Unit',
        isCritical: m.stock <= 0 || m.stock <= m.minStock * 0.5
      }))
  })

  // Top selling products (backend report first, transaction aggregation fallback)
  const topProducts = computed(() => {
    if (Array.isArray(topProductsReport.value) && topProductsReport.value.length > 0) {
      return topProductsReport.value.slice(0, 5).map(item => ({
        id: item.product_id || item.product_name,
        name: item.product_name,
        category: item.category_name || 'Tanpa Kategori',
        soldCount: Number(item.quantity_sold) || 0,
        revenue: Number(item.net_sales ?? item.gross_sales ?? 0)
      }))
    }

    const itemMap = {}
    scopedPaidTransactions.value.forEach(t => {
      ;(t.items || []).forEach(it => {
        const key = it.name || `Item #${it.id}`
        if (!itemMap[key]) {
          itemMap[key] = {
            id: key,
            name: key,
            category: it.category || 'Menu Utama',
            soldCount: 0,
            revenue: 0
          }
        }
        const qty = Number(it.qty) || 1
        itemMap[key].soldCount += qty
        itemMap[key].revenue += Number(it.subtotal ?? (qty * (Number(it.price) || 0))) || 0
      })
    })
    return Object.values(itemMap)
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 5)
  })

  // Group paid orders by WIB date key for chart merging
  const dailyTxMap = computed(() => {
    const map = {}
    scopedPaidTransactions.value.forEach(t => {
      const key = getWibDateKey(t.createdAt || t.date)
      if (!key) return
      if (!map[key]) map[key] = { amount: 0, trx: 0 }
      map[key].amount += Number(t.total) || 0
      map[key].trx += 1
    })
    return map
  })

  const dailyReportMap = computed(() => {
    const map = {}
    ;(salesReport.value || []).forEach(row => {
      if (!row?.date) return
      map[row.date] = {
        amount: Number(row.total_revenue) || 0,
        trx: Number(row.total_orders) || 0
      }
    })
    return map
  })

  const getDailyMetric = (dateKey) => {
    const rep = dailyReportMap.value[dateKey]
    const tx = dailyTxMap.value[dateKey]
    if (rep && (!tx || rep.trx >= tx.trx)) return rep
    return tx || { amount: 0, trx: 0 }
  }

  // Chart points builder for today / week / month
  const getSalesChartPoints = (period) => {
    const todayKey = getWibDateKey(new Date())

    if (period === 'today') {
      const buckets = [
        { label: '00-08', min: 0, max: 8 },
        { label: '08:00', min: 8, max: 10 },
        { label: '10:00', min: 10, max: 12 },
        { label: '12:00', min: 12, max: 14 },
        { label: '14:00', min: 14, max: 16 },
        { label: '16:00', min: 16, max: 18 },
        { label: '18:00', min: 18, max: 20 },
        { label: '20:00', min: 20, max: 24 }
      ]
      return buckets.map(b => {
        const matching = todayPaidTransactions.value.filter(t => {
          const h = getWibHour(t.createdAt || t.date)
          return h >= b.min && h < b.max
        })
        return {
          label: b.label,
          amount: matching.reduce((sum, t) => sum + (Number(t.total) || 0), 0),
          trx: matching.length
        }
      })
    }

    if (period === 'week') {
      const points = []
      for (let offset = 6; offset >= 0; offset -= 1) {
        const dateKey = shiftDateKey(todayKey, -offset)
        const metric = getDailyMetric(dateKey)
        points.push({
          label: getShortDayLabel(dateKey),
          amount: metric.amount,
          trx: metric.trx
        })
      }
      return points
    }

    // Month period: current WIB month divided into 4 weeks (Mgg 1..4)
    const monthPrefix = todayKey.slice(0, 7)
    const [year, month] = monthPrefix.split('-').map(Number)
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
    const weeks = [
      { label: 'Mgg 1', amount: 0, trx: 0 },
      { label: 'Mgg 2', amount: 0, trx: 0 },
      { label: 'Mgg 3', amount: 0, trx: 0 },
      { label: 'Mgg 4', amount: 0, trx: 0 }
    ]

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${monthPrefix}-${String(day).padStart(2, '0')}`
      if (dateKey > todayKey) break
      const metric = getDailyMetric(dateKey)
      const weekIdx = Math.min(3, Math.floor((day - 1) / 7))
      weeks[weekIdx].amount += metric.amount
      weeks[weekIdx].trx += metric.trx
    }
    return weeks
  }

  const fetchDashboardData = async () => {
    isLoading.value = true
    const todayKey = getWibDateKey(new Date())
    const monthStartKey = `${todayKey.slice(0, 7)}-01`
    const weekStartKey = shiftDateKey(todayKey, -6)
    const rangeStartKey = weekStartKey < monthStartKey ? weekStartKey : monthStartKey
    const txFromKey = shiftDateKey(rangeStartKey, -1)
    const txToKey = shiftDateKey(todayKey, 1)

    const outletParams = numericOutletId.value ? { outlet_id: numericOutletId.value } : {}
    const reportOpts = { suppressForbiddenEvent: true }

    try {
      const [
        _txRes,
        _shiftRes,
        _stockRes,
        summaryRes,
        salesRes,
        productsRes
      ] = await Promise.allSettled([
        transactionStore.fetchTransactions(
          { ...outletParams, from: txFromKey, to: txToKey, per_page: 200 },
          reportOpts
        ),
        transactionStore.fetchCurrentShift(outletParams, reportOpts),
        inventoryStore.fetchStock(
          { ...outletParams, per_page: 200 },
          { silent: true }
        ),
        apiClient.get('/tenant/reports/summary', {
          from: todayKey,
          to: todayKey,
          ...outletParams
        }, reportOpts),
        apiClient.get('/tenant/reports/sales', {
          from: rangeStartKey,
          to: todayKey,
          ...outletParams
        }, reportOpts),
        apiClient.get('/tenant/reports/products', {
          from: rangeStartKey,
          to: todayKey,
          sort_by: 'quantity_sold',
          sort_direction: 'desc',
          per_page: 5,
          ...outletParams
        }, reportOpts)
      ])

      summaryReport.value = summaryRes.status === 'fulfilled'
        ? (summaryRes.value?.data || null)
        : null

      salesReport.value = salesRes.status === 'fulfilled' && Array.isArray(salesRes.value?.data)
        ? salesRes.value.data
        : []

      topProductsReport.value = productsRes.status === 'fulfilled' && Array.isArray(productsRes.value?.data)
        ? productsRes.value.data
        : []

      lastSyncedAt.value = new Date().toISOString()
    } finally {
      isLoading.value = false
    }
  }

  return {
    summaryReport,
    salesReport,
    topProductsReport,
    isLoading,
    lastSyncedAt,
    scopedTransactions,
    scopedPaidTransactions,
    todayPaidTransactions,
    todayRevenue,
    todayTransactionCount,
    todayAvgBasket,
    activeShiftCash,
    activeShiftCaption,
    lowStockItems,
    topProducts,
    getSalesChartPoints,
    fetchDashboardData
  }
})
