<template>
  <div class="staff-page animate-fade-in">
    <!-- Header -->
    <div class="page-header">
      <div class="header-titles">
        <h1 class="page-title">Staf & Hak Akses (RBAC)</h1>
        <p class="page-subtitle">
          Kelola akun kasir, supervisor, koki dapur, dan atur penugasan cabang operasional staf Anda.
        </p>
      </div>

      <div class="header-actions">
        <BaseButton variant="primary" size="md" @click="openAddModal">
          <template #icon><AppIcon name="plus" :size="16" /></template>
          Undang Staf Baru
        </BaseButton>
      </div>
    </div>

    <!-- Role Explanation Cards (Contained & Fully Responsive Grid) -->
    <div class="role-cards-grid">
      <div class="role-card">
        <div class="stat-icon-halo halo-purple">
          <AppIcon name="shield" :size="20" />
        </div>
        <div class="role-card-body">
          <div class="role-header-line">
            <span class="role-title">Owner / Pemilik</span>
            <span class="role-tag-badge tag-purple">Akses Penuh</span>
          </div>
          <p class="role-desc">Hak akses absolut, kelola cabang, paket SaaS & analitik keuangan</p>
        </div>
      </div>

      <div class="role-card">
        <div class="stat-icon-halo halo-blue">
          <AppIcon name="users" :size="20" />
        </div>
        <div class="role-card-body">
          <div class="role-header-line">
            <span class="role-title">Supervisor</span>
            <span class="role-tag-badge tag-blue">Otorisasi Kas</span>
          </div>
          <p class="role-desc">Audit laci, rekonsiliasi shift & persetujuan void transaksi</p>
        </div>
      </div>

      <div class="role-card">
        <div class="stat-icon-halo halo-emerald">
          <AppIcon name="pos" :size="20" />
        </div>
        <div class="role-card-body">
          <div class="role-header-line">
            <span class="role-title">Kasir (Cashier)</span>
            <span class="role-tag-badge tag-emerald">Layanan POS</span>
          </div>
          <p class="role-desc">Operasional kasir, input pesanan, buka-tutup shift & cetak struk</p>
        </div>
      </div>

      <div class="role-card">
        <div class="stat-icon-halo halo-amber">
          <AppIcon name="cart" :size="20" />
        </div>
        <div class="role-card-body">
          <div class="role-header-line">
            <span class="role-title">Dapur (Kitchen)</span>
            <span class="role-tag-badge tag-amber">Display KDS</span>
          </div>
          <p class="role-desc">Pantau antrean masak pesanan secara live di Kitchen Display</p>
        </div>
      </div>
    </div>

    <!-- Staff Table Section Inside Contained Card -->
    <div class="table-card base-card card-bordered">
      <div class="table-toolbar">
        <div class="search-box">
          <AppIcon name="search" :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama atau email staf..."
            class="search-input"
          />
        </div>

        <div class="filters-wrap">
          <select v-model="selectedRole" class="filter-select">
            <option value="ALL">Semua Peran (Role)</option>
            <option value="OWNER">Owner</option>
            <option value="SUPERVISOR">Supervisor</option>
            <option value="CASHIER">Kasir</option>
            <option value="KITCHEN">Dapur</option>
          </select>
        </div>
      </div>

      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th class="text-center col-no">No.</th>
              <th>Nama Staf</th>
              <th>Kontak</th>
              <th class="text-center">Peran (Role)</th>
              <th>Penugasan Cabang</th>
              <th>Terakhir Login</th>
              <th class="text-center">Status</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredStaff.length === 0">
              <td colspan="8" class="empty-state">
                <AppIcon name="users" :size="36" class="text-slate-300 mx-auto mb-2" />
                <p class="font-medium text-slate-600">Tidak ada staf ditemukan.</p>
              </td>
            </tr>

            <tr
              v-for="(s, index) in filteredStaff"
              :key="s.id"
              class="table-row"
            >
              <td class="text-center font-medium text-slate-500 col-no">{{ index + 1 }}</td>
              <td>
                <div class="staff-cell">
                  <div class="avatar-circle">
                    {{ s.name.charAt(0).toUpperCase() }}
                  </div>
                  <div class="staff-info">
                    <span class="staff-name">{{ s.name }}</span>
                    <span class="staff-joined">Bergabung: {{ s.joinedDate }}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="contact-info">
                  <span class="contact-email">{{ s.email }}</span>
                  <span class="contact-phone">{{ s.phone }}</span>
                </div>
              </td>
              <td class="text-center">
                <span
                  class="role-badge"
                  :class="`role-${s.role.toLowerCase()}`"
                >
                  {{ s.role }}
                </span>
              </td>
              <td>
                <span class="branch-pill">
                  {{ s.outletName }}
                </span>
              </td>
              <td class="text-xs text-slate-500 whitespace-nowrap">
                {{ formatLastLoginWib(s.lastLoginAt ?? s.lastLogin) }}
              </td>
              <td class="text-center">
                <BaseBadge :variant="s.status === 'ACTIVE' ? 'success' : 'neutral'" size="sm">
                  {{ s.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif' }}
                </BaseBadge>
              </td>
              <td class="text-center">
                <div class="table-actions">
                  <button
                    type="button"
                    class="action-icon-btn btn-edit"
                    title="Ubah Staf"
                    @click="openEditModal(s)"
                  >
                    <AppIcon name="edit" :size="14" />
                  </button>
                  <button
                    v-if="s.role !== 'OWNER'"
                    type="button"
                    class="action-icon-btn btn-delete"
                    title="Hapus Akun Staf"
                    @click="confirmDelete(s)"
                  >
                    <AppIcon name="trash" :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Staff Modal -->
    <StaffModal
      v-model="showStaffModal"
      :staff="selectedStaff"
      @staff-saved="handleStaffSaved"
    />

    <!-- Confirm Delete Modal -->
    <ConfirmModal
      v-model="showDeleteConfirm"
      title="Hapus Akun Staf?"
      confirm-text="Ya, Hapus Akun"
      variant="danger"
      @confirm="executeDelete"
    >
      <p class="text-sm text-slate-600">
        Apakah Anda yakin ingin menghapus akun <strong>{{ staffToDelete?.name }}</strong>? Staf ini tidak akan dapat login lagi ke sistem.
      </p>
    </ConfirmModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import BaseBadge from '@/shared/components/ui/BaseBadge.vue'
import ConfirmModal from '@/shared/components/ui/ConfirmModal.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import StaffModal from '../components/StaffModal.vue'
import { useStaffStore } from '../stores/staffStore'
import { useOutletStore } from '@/shared/stores/outletStore'
import { useToast } from '@/shared/composables/useToast'

const toast = useToast()
const staffStore = useStaffStore()
const outletStore = useOutletStore()

onMounted(async () => {
  await Promise.all([
    staffStore.fetchStaff(),
    outletStore.fetchOutlets()
  ])
})

const searchQuery = ref('')
const selectedRole = ref('ALL')

const showStaffModal = ref(false)
const showDeleteConfirm = ref(false)

const selectedStaff = ref(null)
const staffToDelete = ref(null)

const staffList = computed(() => staffStore.staffList)

const filteredStaff = computed(() => {
  return staffList.value.filter(s => {
    const q = searchQuery.value.toLowerCase().trim()
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)

    const matchesRole =
      selectedRole.value === 'ALL' || s.role === selectedRole.value

    return matchesSearch && matchesRole
  })
})

function formatLastLoginWib(value) {
  if (!value || value === 'Belum pernah login') return 'Belum pernah login'

  let normalized = String(value).trim()
  // Normalize naive SQL timestamps (without timezone info) as UTC
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(normalized)) {
    normalized = normalized.replace(' ', 'T')
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
      normalized += ':00'
    }
    normalized += 'Z'
  }

  const parsed = new Date(normalized)
  if (Number.isNaN(parsed.getTime())) {
    return String(value)
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(parsed)

  const getPart = (type) => parts.find(p => p.type === type)?.value || '00'
  const hour = getPart('hour') === '24' ? '00' : getPart('hour')

  return `${getPart('day')} - ${getPart('month')} - ${getPart('year')}, ${hour}:${getPart('minute')}:${getPart('second')} WIB`
}

function openAddModal() {
  selectedStaff.value = null
  showStaffModal.value = true
}

function openEditModal(s) {
  selectedStaff.value = s
  showStaffModal.value = true
}

function confirmDelete(s) {
  staffToDelete.value = s
  showDeleteConfirm.value = true
}

async function executeDelete() {
  if (!staffToDelete.value) return
  try {
    await staffStore.deleteStaff(staffToDelete.value.id)
    toast.success(`Akun staf ${staffToDelete.value.name} telah dihapus.`)
    showDeleteConfirm.value = false
  } catch (err) {
    const msg = err.getFirstError ? err.getFirstError() : (err.message || 'Gagal menghapus akun staf.')
    toast.error(msg, 'Gagal Menghapus')
  }
}

async function handleStaffSaved() {
  selectedStaff.value = null
  await staffStore.fetchStaff()
}
</script>

<style scoped>
.staff-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.header-titles {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.025em;
  color: var(--text-main);
  margin: 0;
}

.page-subtitle {
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-secondary);
  margin-top: 3px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Role Explanation Cards Grid - Strictly Contained with minmax(0, 1fr) */
.role-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
}

.role-card {
  background: #ffffff;
  border: 1px solid var(--border-app);
  border-radius: var(--radius-xl);
  padding: 12px 14px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
  min-width: 0;
  overflow: hidden;
  transition: all var(--duration-fast) ease;
}

.role-card:hover {
  transform: translateY(-2px);
  border-color: var(--primary-300);
  box-shadow: var(--shadow-sm);
}

.stat-icon-halo {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.halo-purple { background: #faf5ff; color: #7c3aed; }
.halo-blue { background: #eff6ff; color: #2563eb; }
.halo-emerald { background: #ecfdf5; color: #059669; }
.halo-amber { background: #fffbeb; color: #d97706; }

.role-card-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.role-header-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 2px;
}

.role-title {
  font-size: 13px;
  font-weight: 800;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.role-tag-badge {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 9999px;
  letter-spacing: 0.02em;
  white-space: nowrap;
  flex-shrink: 0;
}

.tag-purple { background: #faf5ff; color: #7c3aed; border: 1px solid #e9d5ff; }
.tag-blue { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; }
.tag-emerald { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
.tag-amber { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }

.role-desc {
  font-size: 11px;
  color: var(--slate-500);
  margin: 0;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Table Card */
.table-card {
  border-radius: var(--radius-xl);
  background-color: #ffffff;
  overflow: hidden;
  width: 100%;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--border-app);
}

.search-box {
  position: relative;
  min-width: 240px;
  max-width: 380px;
  flex: 1;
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
  border: 1px solid var(--border-app);
  border-radius: var(--radius-md);
  font-size: 13px;
  color: var(--text-main);
  outline: none;
  background-color: #ffffff;
  transition: all var(--duration-fast) ease;
}

.search-input:focus {
  border-color: var(--primary-500);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.filters-wrap {
  display: flex;
  gap: 8px;
}

.filter-select {
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--border-app);
  border-radius: var(--radius-md);
  font-size: 12.5px;
  color: var(--text-main);
  background-color: #ffffff;
  outline: none;
  cursor: pointer;
}

.filter-select:focus {
  border-color: var(--primary-500);
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table th {
  background: var(--slate-50);
  color: var(--slate-600);
  font-weight: 700;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-app);
  text-align: left;
  white-space: nowrap;
}

.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-app);
  vertical-align: middle;
  color: var(--text-main);
}

.table-row:hover td {
  background-color: var(--slate-50);
}

.col-no {
  width: 44px;
  text-align: center;
}

/* Staff Identity Cell - Fixes the squished Bergabung text */
.staff-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar-circle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 13px;
  flex-shrink: 0;
}

.staff-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.staff-name {
  font-weight: 700;
  color: var(--text-main);
  font-size: 13px;
  line-height: 1.25;
}

.staff-joined {
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1;
}

/* Contact Info */
.contact-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contact-email {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-main);
}

.contact-phone {
  font-size: 11px;
  color: var(--text-muted);
}

/* Badges & Pills */
.role-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.role-owner {
  background: #f3e8ff;
  color: #7e22ce;
  border: 1px solid #d8b4fe;
}

.role-supervisor {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.role-cashier {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

.role-kitchen {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.branch-pill {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--slate-700);
  background-color: var(--slate-100);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  display: inline-block;
}

.table-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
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

.btn-delete:hover {
  background-color: #fee2e2;
  color: #b91c1c;
  border-color: #fecaca;
}

.empty-state {
  text-align: center;
  padding: 2.5rem 1rem;
}

@media (max-width: 1180px) {
  .role-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .role-cards-grid {
    grid-template-columns: 1fr;
  }
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-box {
    max-width: 100%;
  }
}
</style>