<template>
  <div class="inventory-page animate-fade-in">
    <!-- Compact Header -->
    <header class="page-header">
      <div class="header-titles">
        <div class="header-badge">
          <AppIcon name="boxes" :size="14" />
          <span>Gudang & Bahan Baku</span>
        </div>
        <h1 class="page-title">Stok & Inventaris Bahan</h1>
        <p class="page-desc">
          Pantau stok bahan mentah, lakukan penyesuaian fisik (Stock Opname), dan cegah kehabisan bahan saat jam ramai penjualan.
        </p>
      </div>

      <div class="header-actions">
        <BaseButton variant="primary" size="md" @click="openCreateModal">
          <template #icon><AppIcon name="plus" :size="16" /></template>
          Tambah Bahan Baru
        </BaseButton>
      </div>
    </header>

    <!-- Sleek Compact KPI Bar -->
    <div class="compact-kpi-bar base-card card-bordered">
      <div class="kpi-item">
        <div class="kpi-icon-halo halo-blue">
          <AppIcon name="boxes" :size="18" />
        </div>
        <div class="kpi-info">
          <span class="kpi-label">Total Jenis Bahan</span>
          <span class="kpi-value">{{ inventoryStore.scopedMaterials.length }} <small class="kpi-unit">Bahan</small></span>
        </div>
      </div>

      <div class="kpi-divider" />

      <div class="kpi-item">
        <div class="kpi-icon-halo halo-rose">
          <AppIcon name="alert-circle" :size="18" />
        </div>
        <div class="kpi-info">
          <span class="kpi-label">Stok Kritis / Perlu Belanja</span>
          <span class="kpi-value text-rose">{{ inventoryStore.lowStockCount }} <small class="kpi-unit">Bahan</small></span>
        </div>
      </div>

      <div class="kpi-divider" />

      <div class="kpi-item">
        <div class="kpi-icon-halo halo-emerald">
          <AppIcon name="dollar" :size="18" />
        </div>
        <div class="kpi-info">
          <span class="kpi-label">Estimasi Nilai Inventaris</span>
          <span class="kpi-value font-mono text-emerald">Rp {{ formatNumber(inventoryStore.totalValue) }}</span>
        </div>
      </div>
    </div>

    <!-- Inventory Data Table Card (Integrated Toolbar & Prominent Table) -->
    <div class="table-card base-card card-bordered">
      <!-- Table Toolbar Directly Inside Table Card -->
      <div class="table-toolbar">
        <div class="search-wrap">
          <AppIcon name="search" :size="16" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama bahan baku atau SKU..."
            class="search-input"
          />
        </div>

        <div class="filter-options">
          <select v-model="selectedCategory" class="filter-select">
            <option value="all">Semua Kategori Bahan</option>
            <option value="Bahan Utama">Bahan Utama</option>
            <option value="Topping & Lemak">Topping & Lemak</option>
            <option value="Bahan Penunjang">Bahan Penunjang</option>
            <option value="Bahan Isian">Bahan Isian</option>
            <option value="Kemasan & Packaging">Kemasan & Packaging</option>
          </select>

          <select v-model="selectedStockFilter" class="filter-select">
            <option value="all">Semua Status Stok</option>
            <option value="critical">Hanya Stok Menipis / Kritis</option>
            <option value="safe">Stok Aman</option>
          </select>
        </div>
      </div>

      <div class="table-responsive">
        <table class="app-table">
          <thead>
            <tr>
              <th class="text-center w-12">No.</th>
              <th>Nama Bahan Baku & SKU</th>
              <th>Kategori</th>
              <th>Sisa Stok Fisik</th>
              <th>Batas Min.</th>
              <th>Biaya / Unit</th>
              <th>Total Nilai Aset</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredMaterials.length === 0">
              <td colspan="9" class="text-center py-10">
                <div class="empty-state">
                  <AppIcon name="boxes" :size="36" custom-class="text-slate-400" />
                  <p class="mt-2 font-semibold text-slate-700">Tidak ada bahan baku yang cocok dengan filter Anda.</p>
                </div>
              </td>
            </tr>

            <tr v-for="(m, index) in filteredMaterials" :key="m.id">
              <td class="text-center font-medium text-slate-500">{{ index + 1 }}</td>
              <td>
                <div class="material-identity">
                  <strong class="m-name">{{ m.name }}</strong>
                  <span class="m-sku">{{ m.sku }}</span>
                </div>
              </td>

              <td>
                <span class="cat-pill">{{ m.category }}</span>
              </td>

              <td>
                <span :class="['stock-number', { 'is-critical': m.stock <= m.minStock }]">
                  {{ m.stock }} {{ m.unit }}
                </span>
              </td>

              <td>
                <span class="text-secondary text-sm">{{ m.minStock }} {{ m.unit }}</span>
              </td>

              <td>
                <span class="text-secondary text-sm">Rp {{ formatNumber(m.costPerUnit) }}</span>
              </td>

              <td>
                <strong>Rp {{ formatNumber(m.stock * m.costPerUnit) }}</strong>
              </td>

              <td>
                <BaseBadge
                  :variant="m.stock <= m.minStock ? 'danger' : 'success'"
                  :dot="true"
                  :pulse="m.stock <= m.minStock"
                  size="sm"
                >
                  {{ m.stock <= m.minStock ? 'Stok Kritis' : 'Aman' }}
                </BaseBadge>
              </td>

              <td class="text-right">
                <div class="row-actions">
                  <BaseButton
                    variant="secondary"
                    size="sm"
                    @click="openOpnameModal(m)"
                  >
                    <template #icon><AppIcon name="boxes" :size="14" /></template>
                    Opname
                  </BaseButton>

                  <button
                    type="button"
                    class="action-icon-btn btn-edit"
                    title="Ubah Bahan"
                    @click="openEditModal(m)"
                  >
                    <AppIcon name="settings" :size="15" />
                  </button>

                  <button
                    type="button"
                    class="action-icon-btn btn-delete"
                    title="Hapus Bahan"
                    @click="promptDelete(m)"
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

    <!-- Stock Opname Modal -->
    <StockOpnameModal
      v-model="isOpnameModalOpen"
      :material-item="selectedMaterialForOpname"
      @success="isOpnameModalOpen = false"
    />

    <!-- Material Modal (Create/Edit) -->
    <MaterialModal
      v-model="isMaterialModalOpen"
      :material-data="selectedMaterialForEdit"
      @success="isMaterialModalOpen = false"
    />

    <!-- Delete Confirmation Modal -->
    <ConfirmModal
      v-model="isDeleteModalOpen"
      title="Hapus Bahan Baku?"
      :message="`Apakah Anda yakin ingin menghapus '${materialToDelete?.name}' dari inventaris? Data stok dan riwayat mutasi bahan ini akan dihapus.`"
      variant="danger"
      confirm-text="Ya, Hapus Bahan"
      cancel-text="Batal"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useInventoryStore } from '../stores/inventoryStore'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseBadge from '../../../shared/components/ui/BaseBadge.vue'
import ConfirmModal from '../../../shared/components/ui/ConfirmModal.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'
import StockOpnameModal from '../components/StockOpnameModal.vue'
import MaterialModal from '../components/MaterialModal.vue'

const inventoryStore = useInventoryStore()

onMounted(async () => {
  await inventoryStore.fetchStock()
})

const searchQuery = ref('')
const selectedCategory = ref('all')
const selectedStockFilter = ref('all')

const isOpnameModalOpen = ref(false)
const selectedMaterialForOpname = ref(null)

const isMaterialModalOpen = ref(false)
const selectedMaterialForEdit = ref(null)

const isDeleteModalOpen = ref(false)
const materialToDelete = ref(null)

const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(Number(num) || 0)

const filteredMaterials = computed(() => {
  return inventoryStore.scopedMaterials.filter(m => {
    const matchCat = selectedCategory.value === 'all' || m.category === selectedCategory.value
    let matchStock = true
    if (selectedStockFilter.value === 'critical') {
      matchStock = m.stock <= m.minStock
    } else if (selectedStockFilter.value === 'safe') {
      matchStock = m.stock > m.minStock
    }
    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch = !q || m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q)

    return matchCat && matchStock && matchSearch
  })
})

const openOpnameModal = (item) => {
  selectedMaterialForOpname.value = item
  isOpnameModalOpen.value = true
}

const openCreateModal = () => {
  selectedMaterialForEdit.value = null
  isMaterialModalOpen.value = true
}

const openEditModal = (item) => {
  selectedMaterialForEdit.value = { ...item }
  isMaterialModalOpen.value = true
}

const promptDelete = (item) => {
  materialToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (materialToDelete.value) {
    try {
      await inventoryStore.deleteMaterial(materialToDelete.value.id)
      isDeleteModalOpen.value = false
      materialToDelete.value = null
    } catch {
      // Handled by store toast
    }
  }
}
</script>

<style scoped>
.inventory-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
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
  background-color: var(--primary-50);
  color: var(--primary-700);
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
  max-width: 680px;
  margin-top: 3px;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Compact KPI Bar */
.compact-kpi-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  border-radius: var(--radius-lg);
  background: #ffffff;
  gap: 12px;
  flex-wrap: wrap;
}

.kpi-item {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 180px;
}

.kpi-icon-halo {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.halo-blue { background: #eff6ff; color: #2563eb; }
.halo-rose { background: #fef2f2; color: #dc2626; }
.halo-emerald { background: #ecfdf5; color: #059669; }

.kpi-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.kpi-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--slate-500);
  line-height: 1.2;
}

.kpi-value {
  font-size: 14.5px;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.3;
}

.kpi-unit {
  font-size: 11px;
  font-weight: 500;
  color: var(--slate-400);
}

.text-rose {
  color: var(--danger-600);
}

.text-emerald {
  color: var(--success-700);
}

.kpi-divider {
  width: 1px;
  height: 28px;
  background-color: var(--border-app);
}

/* Table Card & Toolbar */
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

.search-wrap {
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

.filter-options {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-select {
  height: 38px;
  padding: 0 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  font-size: 12.5px;
  color: var(--text-main);
  outline: none;
  cursor: pointer;
  transition: border-color var(--duration-fast) ease;
}

.filter-select:focus {
  border-color: var(--primary-500);
}

.table-responsive {
  overflow-x: auto;
  width: 100%;
}

.app-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.app-table th {
  padding: 12px 16px;
  background-color: var(--slate-50);
  font-size: 11px;
  font-weight: 700;
  color: var(--slate-600);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid var(--border-app);
  white-space: nowrap;
}

.app-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-app);
  font-size: 13px;
  color: var(--text-main);
  vertical-align: middle;
}

.app-table tr:hover td {
  background-color: var(--slate-50);
}

.material-identity {
  display: flex;
  flex-direction: column;
}

.m-name {
  font-size: 13px;
  color: var(--text-main);
}

.m-sku {
  font-size: 11px;
  color: var(--text-muted);
}

.cat-pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background-color: var(--slate-100);
  color: var(--slate-700);
  font-size: 11px;
  font-weight: 600;
}

.stock-number {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
}

.stock-number.is-critical {
  color: var(--danger-600);
}

.row-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.action-icon-btn {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  display: flex;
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

@media (max-width: 800px) {
  .compact-kpi-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .kpi-divider {
    display: none;
  }
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .search-wrap {
    max-width: 100%;
  }
  .filter-options {
    width: 100%;
  }
  .filter-select {
    flex: 1;
  }
}
</style>