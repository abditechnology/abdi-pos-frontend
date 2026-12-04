<template>
  <div class="dashboard-page animate-fade-in">
    <!-- Top Greeting & Header Bar -->
    <section class="dashboard-header-bar">
      <div class="greeting-meta">
        <h1 class="greeting-title">
          Dashboard Operasional
          <span class="live-dot" title="Data realtime terhubung" />
        </h1>
        <p class="greeting-subtitle">
          Ringkasan aktivitas penjualan & inventaris untuk <strong>{{ currentOutlet.name }}</strong>
        </p>
      </div>

      <!-- Quick Date & Refresh Actions -->
      <div class="header-actions">
        <div class="date-badge">
          <AppIcon name="clock" :size="16" />
          <span>{{ currentFormattedDate }}</span>
        </div>

        <BaseButton
          variant="secondary"
          size="md"
          :loading="isRefreshing"
          @click="refreshDashboard"
        >
          <template #icon>
            <AppIcon name="refresh" :size="16" :spin="isRefreshing" />
          </template>
          Segarkan Data
        </BaseButton>
      </div>
    </section>

    <!-- Quick Action Shortcuts -->
    <QuickActionGrid @action-click="handleQuickAction" />

    <!-- Stat Cards Grid (4 Key Business Indicators) -->
    <section class="stats-grid">
      <StatCard
        title="Total Omset Hari Ini"
        :value="todayRevenue"
        :is-currency="true"
        :trend="0"
        :caption="todayRevenue > 0 ? 'Hari ini' : 'Belum ada transaksi'"
        icon="dollar"
        theme="blue"
      />

      <StatCard
        title="Jumlah Transaksi"
        :value="todayTransactionCount"
        :trend="0"
        :caption="todayTransactionCount > 0 ? `${todayTransactionCount} transaksi berhasil` : '0 transaksi hari ini'"
        icon="receipt"
        theme="emerald"
      />

      <StatCard
        title="Rata-rata Keranjang"
        :value="todayAvgBasket"
        :is-currency="true"
        :trend="0"
        caption="Basket Size"
        icon="cart"
        theme="purple"
      />

      <StatCard
        title="Kas Shift Berjalan"
        :value="activeShiftCash"
        :is-currency="true"
        :caption="activeShiftCaption"
        icon="clock"
        theme="amber"
      />
    </section>

    <!-- Main Content Dual-Column Grid -->
    <div class="dashboard-main-grid">
      <!-- Left Column: Sales Graph & Recent Transactions -->
      <div class="grid-left-col">
        <SalesChartWidget />
        <RecentTransactionsWidget />
      </div>

      <!-- Right Column: Low Stock Alerts & Top Products -->
      <div class="grid-right-col">
        <LowStockAlertWidget />
        <TopProductsWidget />
      </div>
    </div>

    <!-- Quick Add Product Modal (BaseModal Demo) -->
    <BaseModal
      v-model="isAddProductModalOpen"
      title="Tambah Menu / Produk Baru"
      subtitle="Daftarkan item ke katalog tenant"
      size="md"
    >
      <form @submit.prevent="saveProduct" class="product-form">
        <BaseInput
          v-model="newProduct.name"
          label="Nama Menu / Produk"
          placeholder="Contoh: Terang Bulan Pandan Keju"
          :required="true"
          :error="productErrors.name"
        >
          <template #prefix>
            <AppIcon name="package" :size="16" />
          </template>
        </BaseInput>

        <div class="form-row">
          <BaseInput
            v-model="newProduct.category"
            label="Kategori"
            placeholder="Terang Bulan / Martabak"
            :required="true"
          >
            <template #prefix>
              <AppIcon name="tag" :size="16" />
            </template>
          </BaseInput>

          <BaseInput
            v-model="newProduct.sku"
            label="Kode SKU"
            placeholder="TRG-PDN-01"
            :required="true"
          />
        </div>

        <div class="form-row">
          <BaseInput
            v-model="newProduct.price"
            label="Harga Jual (Rp)"
            type="number"
            placeholder="35000"
            :required="true"
          >
            <template #prefix>
              <AppIcon name="dollar" :size="16" />
            </template>
          </BaseInput>

          <BaseInput
            v-model="newProduct.cost"
            label="HPP / Modal (Rp)"
            type="number"
            placeholder="18000"
            help-text="Hanya terlihat oleh peran berwenang"
          />
        </div>
      </form>

      <template #footer="{ close }">
        <BaseButton variant="ghost" @click="close">
          Batal
        </BaseButton>
        <BaseButton
          variant="primary"
          :loading="isSavingProduct"
          @click="saveProduct"
        >
          Simpan Produk
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Confirm Close Shift Modal (ConfirmModal Demo) -->
    <ConfirmModal
      v-model="isCloseShiftModalOpen"
      title="Konfirmasi Tutup Shift Kasir"
      message="Apakah Anda yakin ingin menutup shift kasir saat ini? Pastikan uang fisik di kas laci telah dihitung dengan benar."
      variant="warning"
      confirm-text="Ya, Tutup Shift"
      cancel-text="Kembali"
      :loading="isClosingShift"
      @confirm="executeCloseShift"
    >
      <template #details>
        <div class="shift-summary-box">
          <div class="shift-item">
            <span>Kas Awal:</span>
            <strong>Rp {{ formatNumber(activeShiftStartingCash) }}</strong>
          </div>
          <div class="shift-item">
            <span>Total Transaksi Masuk:</span>
            <strong>Rp {{ formatNumber(activeShiftCashSales) }}</strong>
          </div>
          <div class="shift-item highlight">
            <span>Total Akhir Kas:</span>
            <strong>Rp {{ formatNumber(activeShiftCash) }}</strong>
          </div>
        </div>
      </template>
    </ConfirmModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useOutletStore } from '../../../shared/stores/outletStore'
import { useTransactionStore } from '../../transactions/stores/transactionStore'
import { useDashboardStore } from '../stores/dashboardStore'
import { useToast } from '../../../shared/composables/useToast'
import { useAuthStore } from '../../../shared/stores/authStore'
import { canAccessRoles, getAccessDeniedMessage } from '../../../shared/utils/accessControl'

// Supporting UI Components
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import ConfirmModal from '../../../shared/components/ui/ConfirmModal.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'

// Dashboard Widgets
import QuickActionGrid from '../components/QuickActionGrid.vue'
import StatCard from '../components/StatCard.vue'
import SalesChartWidget from '../components/SalesChartWidget.vue'
import RecentTransactionsWidget from '../components/RecentTransactionsWidget.vue'
import TopProductsWidget from '../components/TopProductsWidget.vue'
import LowStockAlertWidget from '../components/LowStockAlertWidget.vue'

const router = useRouter()
const outletStore = useOutletStore()
const { currentOutlet, currentOutletId } = storeToRefs(outletStore)
const transactionStore = useTransactionStore()
const dashboardStore = useDashboardStore()
const toast = useToast()
const authStore = useAuthStore()

const isRefreshing = ref(false)

onMounted(async () => {
  await dashboardStore.fetchDashboardData()
})

watch(currentOutletId, async (newId, oldId) => {
  if (newId !== oldId) {
    await dashboardStore.fetchDashboardData()
  }
})

const todayRevenue = computed(() => dashboardStore.todayRevenue)
const todayTransactionCount = computed(() => dashboardStore.todayTransactionCount)
const todayAvgBasket = computed(() => dashboardStore.todayAvgBasket)
const activeShiftCash = computed(() => dashboardStore.activeShiftCash)
const activeShiftCaption = computed(() => dashboardStore.activeShiftCaption)

const activeShiftStartingCash = computed(() => {
  return Number(transactionStore.currentActiveShift?.startingCash || 0)
})

const activeShiftCashSales = computed(() => {
  return Math.max(0, activeShiftCash.value - activeShiftStartingCash.value)
})

const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(Number(num) || 0)

// Modals State
const isAddProductModalOpen = ref(false)
const isSavingProduct = ref(false)
const isCloseShiftModalOpen = ref(false)
const isClosingShift = ref(false)

const newProduct = ref({
  name: '',
  category: 'Terang Bulan',
  sku: '',
  price: '',
  cost: ''
})

const productErrors = ref({})

const currentFormattedDate = computed(() => {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date())
})

// Refresh handler with animation
const refreshDashboard = async () => {
  isRefreshing.value = true
  try {
    await dashboardStore.fetchDashboardData()
    toast.success('Data metrik dashboard berhasil diperbarui!', 'Sinkronisasi Selesai')
  } finally {
    isRefreshing.value = false
  }
}

// Quick action click dispatcher
const handleQuickAction = (actionId) => {
  if (actionId === 'open-pos') {
    router.push('/pos')
  } else if (actionId === 'add-product') {
    const allowedRoles = ['owner', 'tenant_admin', 'manager']
    if (!canAccessRoles(authStore.user, allowedRoles)) {
      toast.warning(
        getAccessDeniedMessage({
          title: 'Tambah Produk',
          allowedRoles,
          currentRoleCode: authStore.user?.roleCode
        }),
        'Akses Fitur Dibatasi'
      )
      return
    }
    newProduct.value = { name: '', category: 'Terang Bulan', sku: '', price: '', cost: '' }
    productErrors.value = {}
    isAddProductModalOpen.value = true
  } else if (actionId === 'close-shift') {
    isCloseShiftModalOpen.value = true
  } else if (actionId === 'open-demo') {
    const allowedRoles = ['owner', 'tenant_admin', 'superadmin']
    if (!canAccessRoles(authStore.user, allowedRoles)) {
      toast.warning(
        getAccessDeniedMessage({
          title: 'Demo Komponen UI',
          allowedRoles,
          currentRoleCode: authStore.user?.roleCode
        }),
        'Akses Fitur Dibatasi'
      )
      return
    }
    router.push('/app/components-demo')
  }
}

// Save product mock
const saveProduct = () => {
  if (!newProduct.value.name.trim()) {
    productErrors.value.name = 'Nama produk tidak boleh kosong'
    return
  }

  isSavingProduct.value = true
  setTimeout(() => {
    isSavingProduct.value = false
    isAddProductModalOpen.value = false
    toast.success(`Produk "${newProduct.value.name}" berhasil ditambahkan!`, 'Katalog Diperbarui')
  }, 600)
}

// Close active shift
const executeCloseShift = async () => {
  const activeShift = transactionStore.currentActiveShift
  if (!activeShift) {
    isCloseShiftModalOpen.value = false
    toast.info('Saat ini tidak ada shift kasir yang sedang aktif.', 'Shift Tidak Aktif')
    return
  }

  isClosingShift.value = true
  try {
    await transactionStore.closeShift({
      shiftId: activeShift.id,
      actualCash: activeShiftCash.value,
      notes: 'Ditutup melalui Dashboard Operasional'
    })
    isCloseShiftModalOpen.value = false
    await dashboardStore.fetchDashboardData()
    toast.warning('Shift kasir berhasil ditutup dan direkap.', 'Shift Ditutup')
  } catch (e) {
    toast.error(e?.message || 'Gagal menutup shift kasir.', 'Gagal Tutup Shift')
  } finally {
    isClosingShift.value = false
  }
}
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Header Bar */
.dashboard-header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  flex-wrap: wrap;
  gap: 16px;
}

.greeting-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

.live-dot {
  width: 9px;
  height: 9px;
  background-color: var(--success-500);
  border-radius: var(--radius-full);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
  animation: pulseDot 2s infinite ease-in-out;
}

.greeting-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin-top: 3px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.date-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-app);
  border-radius: var(--radius-lg);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  box-shadow: var(--shadow-xs);
}

/* 4-Column Stat Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

/* Main 2-Column Section */
.dashboard-main-grid {
  display: grid;
  grid-template-columns: 1fr 390px;
  gap: 24px;
  align-items: start;
}

.grid-left-col,
.grid-right-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Modal Form Styles */
.product-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

/* Shift Summary Box */
.shift-summary-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
}

.shift-item {
  display: flex;
  justify-content: space-between;
  color: var(--text-secondary);
}

.shift-item.highlight {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed var(--slate-300);
  color: var(--text-main);
  font-size: 14px;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dashboard-main-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
