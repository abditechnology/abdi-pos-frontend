<template>
  <div class="customers-page space-y-6">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Pelanggan & Program Loyalitas</h1>
        <p class="page-subtitle">
          Database pelanggan setia, tier membership, riwayat belanja, dan akumulasi poin loyalty reward.
        </p>
      </div>

      <div class="header-actions">
        <BaseButton variant="primary" size="md" @click="openAddModal">
          <AppIcon name="plus" :size="16" />
          Daftarkan Pelanggan Baru
        </BaseButton>
      </div>
    </div>

    <!-- Metrics Cards (Cards with Colored Halo Icons) -->
    <div class="metrics-grid-3">
      <div class="stat-card">
        <div class="stat-icon-halo halo-blue">
          <AppIcon name="users" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Total Pelanggan</span>
          <span class="stat-value">{{ customers.length }} Orang</span>
          <span class="stat-sub">Member terdaftar di sistem</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-halo halo-amber">
          <AppIcon name="gift" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Total Poin Beredar</span>
          <span class="stat-value font-mono">{{ customerStore.totalPointsCirculating }} Pts</span>
          <span class="stat-sub">Saldo poin reward aktif</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-halo halo-emerald">
          <AppIcon name="dollar" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Total Belanja Member</span>
          <span class="stat-value font-mono">{{ formatRp(totalMemberSpent) }}</span>
          <span class="stat-sub">Akumulasi transaksi member</span>
        </div>
      </div>

      <!-- <div class="stat-card">
        <div class="stat-icon-halo halo-purple">
          <AppIcon name="shield" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Member VIP (Platinum)</span>
          <span class="stat-value">{{ platinumCount }} Member</span>
          <span class="stat-sub">Tingkatan tier tertinggi</span>
        </div>
      </div> -->
    </div>

    <!-- Table Section -->
    <BaseCard>
      <div class="table-toolbar">
        <div class="search-box">
          <AppIcon name="search" :size="18" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, no. HP, atau kode referral..."
            class="search-input"
          />
        </div>

        <!-- <div class="filters-wrap">
          <select v-model="selectedTier" class="filter-select">
            <option value="ALL">Semua Tier</option>
            <option value="PLATINUM">Platinum</option>
            <option value="GOLD">Gold</option>
            <option value="SILVER">Silver</option>
            <option value="BRONZE">Bronze</option>
          </select>
        </div> -->
      </div>

      <div tabindex="0" role="region" aria-label="Daftar Pelanggan dan Member" class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th class="text-center col-no">No.</th>
              <th>Pelanggan</th>
              <th>Kode Referal</th>
              <th>Kontak</th>
              <th class="text-right">Poin</th>
              <th class="text-right">Total Belanja</th>
              <th class="text-center">Kunjungan</th>
              <th>Terakhir Datang</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredCustomers.length === 0">
              <td colspan="9" class="empty-state">
                <AppIcon name="users" :size="36" class="empty-icon" />
                <p class="empty-title">Tidak ada pelanggan ditemukan.</p>
              </td>
            </tr>

            <tr
              v-for="(c, index) in filteredCustomers"
              :key="c.id"
              class="table-row"
            >
              <td class="text-center row-number">{{ index + 1 }}</td>
              <td>
                <div class="customer-cell">
                  <div class="avatar-circle">
                    {{ c.name.charAt(0).toUpperCase() }}
                  </div>
                  <div class="customer-meta">
                    <span class="customer-name">{{ c.name }}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="referral-cell">
                  <span v-if="c.referralCode" class="referral-code-pill">
                    {{ c.referralCode }}
                  </span>
                  <span v-else class="referral-empty">-</span>

                  <div v-if="c.referred_by_code || c.referred_by_customer_id" class="referrer-meta">
                    <span class="referrer-label">Diajak:</span>
                    <span class="referrer-code">{{ c.referred_by_code || `#${c.referred_by_customer_id}` }}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="contact-cell">
                  <span class="contact-phone">{{ c.phone }}</span>
                  <span class="contact-email">{{ c.email || '-' }}</span>
                </div>
              </td>
              <td class="text-right points-cell">
                {{ c.points }} pts
              </td>
              <td class="text-right spent-cell">
                {{ formatRp(c.totalSpent) }}
              </td>
              <td class="text-center visits-cell">
                {{ c.totalVisits }}x
              </td>
              <td class="last-visit-cell">
                {{ c.lastVisit }}
              </td>
              <td class="text-center">
                <div class="action-buttons">
                  <BaseButton variant="secondary" size="sm" @click="openEditModal(c)">
                    <AppIcon name="edit" :size="14" />
                  </BaseButton>
                  <BaseButton variant="danger" size="sm" @click="confirmDelete(c)">
                    <AppIcon name="trash" :size="14" />
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Customer Modal -->
    <CustomerModal
      v-model="showCustomerModal"
      :customer="selectedCustomer"
      @customer-saved="handleCustomerSaved"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmModal
      v-model="showDeleteConfirm"
      title="Hapus Pelanggan?"
      confirm-text="Ya, Hapus Pelanggan"
      variant="danger"
      @confirm="executeDelete"
    >
      <p class="text-sm text-slate-600">
        Apakah Anda yakin ingin menghapus data member <strong>{{ customerToDelete?.name }}</strong>? Riwayat poin loyalty akan terhapus.
      </p>
    </ConfirmModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseCard from '@/shared/components/ui/BaseCard.vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import ConfirmModal from '@/shared/components/ui/ConfirmModal.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import CustomerModal from '../components/CustomerModal.vue'
import { useCustomerStore } from '../stores/customerStore'
import { useToast } from '@/shared/composables/useToast'

const toast = useToast()
const customerStore = useCustomerStore()

onMounted(() => {
  customerStore.fetchCustomers({ per_page: 100 })
})

const searchQuery = ref('')
const selectedTier = ref('ALL')

const showCustomerModal = ref(false)
const showDeleteConfirm = ref(false)

const selectedCustomer = ref(null)
const customerToDelete = ref(null)

const customers = computed(() => customerStore.customers)

const filteredCustomers = computed(() => {
  return customers.value.filter(c => {
    const q = searchQuery.value.toLowerCase().trim()
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.referralCode.toLowerCase().includes(q)

    const matchesTier =
      selectedTier.value === 'ALL' || c.tier === selectedTier.value

    return matchesSearch && matchesTier
  })
})

const totalMemberSpent = computed(() => {
  return customers.value.reduce((sum, c) => sum + c.totalSpent, 0)
})

const platinumCount = computed(() => {
  return customers.value.filter(c => c.tier === 'PLATINUM').length
})

function formatRp(val) {
  if (typeof val !== 'number') return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

function openAddModal() {
  selectedCustomer.value = null
  showCustomerModal.value = true
}

function openEditModal(c) {
  selectedCustomer.value = c
  showCustomerModal.value = true
}

function confirmDelete(c) {
  customerToDelete.value = c
  showDeleteConfirm.value = true
}

function executeDelete() {
  if (customerToDelete.value) {
    customerStore.deleteCustomer(customerToDelete.value.id)
    toast.success(`Data pelanggan ${customerToDelete.value.name} berhasil dihapus.`)
    showDeleteConfirm.value = false
  }
}

function handleCustomerSaved() {
  selectedCustomer.value = null
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 1.625rem;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.025em;
  color: #0f172a;
  margin: 0;
}

.page-subtitle {
  font-size: 0.925rem;
  line-height: 1.6;
  color: #64748b;
  margin-top: 0.5rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.75rem;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  border-width: 1px;
}

.metric-icon-box {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-info {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.metric-value {
  font-size: 1.35rem;
  font-weight: 800;
  font-family: monospace;
  line-height: 1.3;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.search-box {
  position: relative;
  min-width: 280px;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

.search-input {
  width: 100%;
  padding: 0.55rem 0.75rem 0.55rem 2.25rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
}

.search-input:focus {
  outline: none;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
}

.filters-wrap {
  display: flex;
  gap: 0.5rem;
}

.filter-select {
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  background-color: #ffffff;
}

.table-wrapper {
  overflow-x: auto;
  max-inline-size: 100%;
  border-radius: var(--radius-md);
}

.table-wrapper:focus-visible {
  outline: 2px solid #0284c7;
  outline-offset: 2px;
}

.data-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.875rem;
}

.data-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  white-space: nowrap;
}

.data-table td {
  padding: 0.9rem 1rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.table-row {
  transition: background-color 0.15s ease;
}

.table-row:hover {
  background-color: #f8fafc;
}

.text-center {
  text-align: center !important;
}

.text-right {
  text-align: right !important;
}

.col-no {
  width: 3.25rem;
}

.row-number {
  font-weight: 500;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.customer-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.customer-name {
  font-weight: 700;
  color: #1e293b;
  line-height: 1.35;
}

.referral-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  min-width: 130px;
}

.referral-code-pill {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #1d4ed8;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 0.2rem 0.55rem;
  border-radius: 6px;
  line-height: 1.2;
}

.referral-empty {
  color: #94a3b8;
  font-size: 0.8rem;
}

.referrer-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  color: #64748b;
  line-height: 1.3;
  white-space: nowrap;
}

.referrer-label {
  color: #64748b;
}

.referrer-code {
  font-family: var(--font-mono);
  font-weight: 600;
  color: #334155;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  padding: 0.08rem 0.35rem;
  border-radius: 4px;
}

.contact-cell {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-size: 0.8rem;
}

.contact-phone {
  font-weight: 600;
  color: #334155;
  font-variant-numeric: tabular-nums;
}

.contact-email {
  color: #64748b;
  font-size: 0.75rem;
}

.points-cell {
  font-family: var(--font-mono);
  font-weight: 700;
  color: #d97706;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.spent-cell {
  font-family: var(--font-mono);
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.visits-cell {
  font-weight: 600;
  font-size: 0.8rem;
  color: #334155;
  font-variant-numeric: tabular-nums;
}

.last-visit-cell {
  font-size: 0.8rem;
  color: #64748b;
  white-space: nowrap;
}

.action-buttons {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
}

.empty-icon {
  color: #cbd5e1;
  margin: 0 auto 0.5rem;
}

.empty-title {
  font-weight: 500;
  color: #475569;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #0284c7;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.tier-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.tier-platinum {
  background: #f3e8ff;
  color: #7e22ce;
  border: 1px solid #d8b4fe;
}

.tier-gold {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}

.tier-silver {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.tier-bronze {
  background: #ffedd5;
  color: #c2410c;
  border: 1px solid #fed7aa;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
}
</style>
