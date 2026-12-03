<template>
  <div class="platform-tenants-page animate-fade-in">
    <!-- Compact Header -->
    <header class="page-header">
      <div class="header-titles">
        <div class="header-badge">
          <AppIcon name="store" :size="14" />
          <span>Manajemen Klien SaaS</span>
        </div>
        <h1 class="page-title">Daftar Tenant & Pengguna POS</h1>
        <p class="page-desc">
          Kelola seluruh bisnis yang mendaftar di sistem Abdi POS. Pantau paket langganan, subdomain, status aktif, dan jumlah cabang.
        </p>
      </div>

      <div class="header-actions">
        <BaseButton variant="primary" size="md" @click="openCreateModal">
          <template #icon><AppIcon name="plus" :size="16" /></template>
          Tambah Tenant Baru
        </BaseButton>
      </div>
    </header>

    <!-- Tenants Data Table Card (Integrated Toolbar & Prominent Table) -->
    <div class="table-card base-card card-bordered">
      <!-- Integrated Table Toolbar -->
      <div class="table-toolbar">
        <div class="search-box">
          <AppIcon name="search" :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama bisnis, subdomain, atau nama pemilik..."
            class="search-input"
          />
        </div>

        <div class="filter-controls">
          <!-- Status Filter Pills -->
          <div class="status-pills">
            <button
              v-for="s in statusOptions"
              :key="s.value"
              type="button"
              :class="['pill-btn', { 'is-active': selectedStatus === s.value }]"
              @click="selectedStatus = s.value"
            >
              {{ s.label }}
            </button>
          </div>

          <!-- Plan Filter Dropdown -->
          <select v-model="selectedPlan" class="plan-filter-select">
            <option value="all">Semua Paket SaaS</option>
            <option v-for="plan in platformStore.plans" :key="plan.id" :value="plan.id">
              {{ plan.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-responsive">
        <table class="tenants-table">
          <thead>
            <tr>
              <th class="text-center col-no">No.</th>
              <th>Bisnis & Subdomain</th>
              <th>Pemilik (Owner)</th>
              <th>Paket Langganan</th>
              <th>Cabang</th>
              <th>Status Akun</th>
              <th>Masa Berlaku</th>
              <th class="text-right">Aksi Superadmin</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredTenants.length === 0">
              <td colspan="8" class="text-center py-8">
                <div class="empty-state">
                  <AppIcon name="store" :size="36" custom-class="text-slate-400" />
                  <p class="mt-2 font-semibold text-slate-700">Tidak ada tenant yang sesuai dengan filter.</p>
                </div>
              </td>
            </tr>

            <tr v-for="(t, index) in filteredTenants" :key="t.id" class="tenant-row">
              <!-- Numbering -->
              <td class="text-center font-medium text-slate-500 col-no">{{ index + 1 }}</td>

              <!-- Business & Domain -->
              <td>
                <div class="tenant-identity">
                  <span class="tenant-name">{{ t.name }}</span>
                  <a :href="`https://${t.subdomain}`" target="_blank" class="tenant-subdomain">
                    {{ t.subdomain }}
                    <AppIcon name="arrow-up-right" :size="12" />
                  </a>
                  <span v-if="t.customDomain" class="custom-domain-tag">
                    <AppIcon name="globe" :size="12" />
                    {{ t.customDomain }}
                  </span>
                </div>
              </td>

              <!-- Owner -->
              <td>
                <div class="owner-info">
                  <span class="owner-name">{{ t.ownerName }}</span>
                  <span class="owner-contact">{{ t.ownerEmail }}</span>
                  <span class="owner-phone">{{ t.phone }}</span>
                </div>
              </td>

              <!-- Plan -->
              <td>
                <div class="plan-cell">
                  <span class="plan-badge">{{ getPlanName(t.planId) }}</span>
                  <span class="plan-price">Rp {{ formatNumber(getPlanPrice(t.planId)) }}/bln</span>
                </div>
              </td>

              <!-- Outlets Count -->
              <td>
                <span class="outlets-count-pill">{{ t.outletsCount }} Cabang</span>
              </td>

              <!-- Status -->
              <td>
                <BaseBadge
                  :variant="t.status === 'active' ? 'success' : t.status === 'trial' ? 'warning' : 'danger'"
                  :dot="true"
                  :pulse="t.status === 'trial'"
                  size="sm"
                >
                  {{ t.status === 'active' ? 'Aktif' : t.status === 'trial' ? 'Masa Trial' : 'Dibekukan' }}
                </BaseBadge>
              </td>

              <!-- Expiry -->
              <td>
                <span class="date-text">{{ t.expiresAt }}</span>
              </td>

              <!-- Superadmin Action Buttons -->
              <td class="text-right">
                <div class="actions-group">
                  <!-- Impersonate (Login sebagai Tenant) -->
                  <button
                    type="button"
                    class="action-btn btn-impersonate"
                    title="Masuk ke Akun Tenant (Impersonate)"
                    @click="impersonateTenant(t)"
                  >
                    <AppIcon name="user" :size="14" />
                    <span>Login</span>
                  </button>

                  <!-- Edit Tenant -->
                  <button
                    type="button"
                    class="action-icon-btn btn-edit"
                    title="Ubah Data Tenant"
                    @click="openEditModal(t)"
                  >
                    <AppIcon name="settings" :size="15" />
                  </button>

                  <!-- Toggle Suspend / Active -->
                  <button
                    v-if="t.status === 'active'"
                    type="button"
                    class="action-icon-btn btn-suspend"
                    title="Bekukan Akun (Suspend)"
                    @click="promptSuspend(t)"
                  >
                    <AppIcon name="alert-triangle" :size="15" />
                  </button>
                  <button
                    v-else
                    type="button"
                    class="action-icon-btn btn-activate"
                    title="Aktifkan Kembali Akun"
                    @click="activateTenant(t)"
                  >
                    <AppIcon name="check-circle" :size="15" />
                  </button>

                  <!-- Delete -->
                  <button
                    type="button"
                    class="action-icon-btn btn-delete"
                    title="Hapus Tenant Permanen"
                    @click="promptDelete(t)"
                  >
                    <AppIcon name="trash" :size="15" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tenant Modal (Create & Edit) -->
    <TenantModal
      v-model="isModalOpen"
      :tenant-data="selectedTenantForEdit"
      @success="isModalOpen = false"
    />

    <!-- Suspend Confirmation Modal -->
    <ConfirmModal
      v-model="isSuspendModalOpen"
      title="Bekukan Akun Tenant?"
      :message="`Apakah Anda yakin ingin membekukan akun tenant '${tenantToSuspend?.name}'? Seluruh akses kasir dan storefront domain akan dihentikan sementara.`"
      variant="warning"
      confirm-text="Ya, Bekukan Akun"
      cancel-text="Batal"
      @confirm="confirmSuspendAction"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-model="isDeleteModalOpen"
      title="Hapus Tenant Permanen?"
      :message="`PERINGATAN: Tindakan ini akan menghapus data '${tenantToDelete?.name}' secara permanen dari server. Tindakan ini tidak dapat dibatalkan.`"
      variant="danger"
      confirm-text="Hapus Permanen"
      cancel-text="Batalkan"
      @confirm="confirmDeleteAction"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePlatformStore } from '../stores/platformStore'
import { useAuthStore } from '../../../shared/stores/authStore'
import { useToast } from '../../../shared/composables/useToast'

import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseBadge from '../../../shared/components/ui/BaseBadge.vue'
import ConfirmModal from '../../../shared/components/ui/ConfirmModal.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'
import TenantModal from '../components/TenantModal.vue'

const router = useRouter()
const platformStore = usePlatformStore()
const authStore = useAuthStore()
const toast = useToast()

onMounted(async () => {
  await Promise.all([
    platformStore.fetchTenants(),
    platformStore.fetchPlatformPlans()
  ])
})

const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(Number(num) || 0)

const searchQuery = ref('')
const selectedStatus = ref('all')
const selectedPlan = ref('all')

const statusOptions = [
  { label: 'Semua Status', value: 'all' },
  { label: 'Aktif', value: 'active' },
  { label: 'Masa Trial', value: 'trial' },
  { label: 'Dibekukan', value: 'suspended' }
]

// Modal states
const isModalOpen = ref(false)
const selectedTenantForEdit = ref(null)

const isSuspendModalOpen = ref(false)
const tenantToSuspend = ref(null)

const isDeleteModalOpen = ref(false)
const tenantToDelete = ref(null)

const filteredTenants = computed(() => {
  return platformStore.tenants.filter(t => {
    // Filter status
    const matchStatus = selectedStatus.value === 'all' || t.status === selectedStatus.value
    // Filter plan
    const matchPlan = selectedPlan.value === 'all' || t.planId === Number(selectedPlan.value)
    // Filter search
    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch = !q ||
      t.name.toLowerCase().includes(q) ||
      t.subdomain.toLowerCase().includes(q) ||
      t.ownerName.toLowerCase().includes(q) ||
      t.ownerEmail.toLowerCase().includes(q)

    return matchStatus && matchPlan && matchSearch
  })
})

const getPlanName = (planId) => {
  const plan = platformStore.plans.find(p => p.id === planId)
  return plan ? plan.name : 'Standar'
}

const getPlanPrice = (planId) => {
  const plan = platformStore.plans.find(p => p.id === planId)
  return plan ? plan.priceMonthly : 0
}

const openCreateModal = () => {
  selectedTenantForEdit.value = null
  isModalOpen.value = true
}

const openEditModal = (tenant) => {
  selectedTenantForEdit.value = { ...tenant }
  isModalOpen.value = true
}

const promptSuspend = (tenant) => {
  tenantToSuspend.value = tenant
  isSuspendModalOpen.value = true
}

const confirmSuspendAction = () => {
  if (tenantToSuspend.value) {
    platformStore.updateTenantStatus(tenantToSuspend.value.id, 'suspended', 'Dibekukan oleh Superadmin')
    isSuspendModalOpen.value = false
    tenantToSuspend.value = null
  }
}

const activateTenant = (tenant) => {
  platformStore.updateTenantStatus(tenant.id, 'active', 'Diaktifkan kembali oleh Superadmin')
}

const promptDelete = (tenant) => {
  tenantToDelete.value = tenant
  isDeleteModalOpen.value = true
}

const confirmDeleteAction = () => {
  if (tenantToDelete.value) {
    platformStore.deleteTenant(tenantToDelete.value.id)
    isDeleteModalOpen.value = false
    tenantToDelete.value = null
  }
}

// Fitur Impersonate: Masuk ke aplikasi sebagai tenant tersebut
const impersonateTenant = (tenant) => {
  authStore.tenant = {
    id: tenant.id,
    name: tenant.name,
    slug: tenant.slug,
    subdomain: tenant.subdomain,
    customDomain: tenant.customDomain,
    plan: getPlanName(tenant.planId),
    status: tenant.status,
    currency: 'IDR',
    currencySymbol: 'Rp'
  }
  authStore.user = {
    id: 99,
    name: tenant.ownerName,
    email: tenant.ownerEmail,
    role: 'Owner (Impersonated by Superadmin)',
    roleCode: 'owner',
    isImpersonating: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces'
  }

  toast.success(`Berhasil login sebagai "${tenant.name}". Anda dialihkan ke Portal Tenant.`, 'Mode Impersonate Aktif')
  router.push('/app/dashboard')
}
</script>

<style scoped>
.platform-tenants-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.header-titles {
  display: flex;
  flex-direction: column;
}

.header-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  background-color: #ede9fe;
  color: #5b21b6;
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 4px;
  width: fit-content;
}

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.page-desc {
  font-size: 13px;
  color: var(--text-secondary);
  max-width: 720px;
  margin-top: 3px;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Table Card & Integrated Toolbar */
.table-card {
  border-radius: var(--radius-xl);
  background-color: #ffffff;
  overflow: hidden;
  width: 100%;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid var(--border-app);
  gap: 12px;
  flex-wrap: wrap;
  background-color: #ffffff;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 380px;
  min-width: 240px;
}

.search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--slate-400);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 34px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  font-size: 13px;
  color: var(--text-main);
  outline: none;
  background: #ffffff;
  transition: all var(--duration-fast) ease;
}

.search-input:focus {
  border-color: var(--primary-500);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.filter-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.status-pills {
  display: flex;
  align-items: center;
  background-color: var(--slate-100);
  padding: 3px;
  border-radius: var(--radius-md);
}

.pill-btn {
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--slate-600);
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast) ease;
  cursor: pointer;
}

.pill-btn.is-active {
  background-color: #ffffff;
  color: var(--primary-600);
  box-shadow: var(--shadow-xs);
}

.plan-filter-select {
  height: 36px;
  padding: 0 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  font-size: 12.5px;
  color: var(--text-main);
  outline: none;
  cursor: pointer;
}

.plan-filter-select:focus {
  border-color: var(--primary-500);
}

/* Table */
.table-responsive {
  width: 100%;
  overflow-x: auto;
}

.tenants-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
}

.tenants-table th {
  padding: 12px 16px;
  background-color: var(--slate-50);
  color: var(--slate-600);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  border-bottom: 1px solid var(--border-app);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.tenants-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-app);
  vertical-align: middle;
}

.tenant-row:hover td {
  background-color: var(--slate-50);
}

.col-no {
  width: 44px;
  text-align: center;
}

.tenant-identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tenant-name {
  font-weight: 700;
  color: var(--text-main);
  font-size: 13px;
}

.tenant-subdomain {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--primary-600);
  font-family: monospace;
}

.custom-domain-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: #047857;
  background-color: #ecfdf5;
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  width: fit-content;
  margin-top: 2px;
}

.owner-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.owner-name {
  font-weight: 600;
  color: var(--text-main);
  font-size: 13px;
}

.owner-contact, .owner-phone {
  font-size: 11px;
  color: var(--text-muted);
}

.plan-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.plan-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  color: #4338ca;
  background-color: #ede9fe;
  padding: 1px 7px;
  border-radius: var(--radius-sm);
  width: fit-content;
}

.plan-price {
  font-size: 11px;
  color: var(--text-muted);
}

.outlets-count-pill {
  font-size: 11.5px;
  font-weight: 600;
  background-color: var(--slate-100);
  color: var(--slate-700);
  padding: 2px 7px;
  border-radius: var(--radius-sm);
}

.date-text {
  font-size: 12px;
  color: var(--text-secondary);
}

/* Actions Group */
.actions-group {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  white-space: nowrap;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 30px;
  padding: 0 10px;
  border-radius: var(--radius-md);
  font-size: 12px;
  font-weight: 600;
  transition: all var(--duration-fast) ease;
  cursor: pointer;
  border: 1px solid var(--border-app);
  background-color: #ffffff;
}

.btn-impersonate {
  background-color: var(--primary-50);
  color: var(--primary-700);
  border-color: var(--primary-200);
}
.btn-impersonate:hover {
  background-color: var(--primary-600);
  color: #ffffff;
  border-color: var(--primary-600);
}

.action-icon-btn {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all var(--duration-fast) ease;
}

.btn-edit:hover {
  background-color: var(--primary-50);
  color: var(--primary-600);
  border-color: var(--primary-200);
}

.btn-suspend { color: #d97706; }
.btn-suspend:hover { background-color: #fffbeb; border-color: #fef3c7; }

.btn-activate { color: #059669; }
.btn-activate:hover { background-color: #ecfdf5; border-color: #d1fae5; }

.btn-delete { color: #dc2626; }
.btn-delete:hover { background-color: #fef2f2; border-color: #fee2e2; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.text-right { text-align: right; }
.text-center { text-align: center; }
.py-8 { padding-top: 2rem; padding-bottom: 2rem; }

@media (max-width: 860px) {
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-box {
    max-width: 100%;
  }
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
  .status-pills {
    overflow-x: auto;
  }
}
</style>