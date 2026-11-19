<template>
  <BaseModal
    :model-value="modelValue"
    title="Rincian Transaksi Kas"
    subtitle="Detail catatan mutasi buku kas dan sumber arus keuangan"
    size="md"
    @update:model-value="val => $emit('update:modelValue', val)"
  >
    <div v-if="transaction" class="tx-detail-modal-body">
      <!-- Amount Header Card -->
      <div
        class="tx-amount-card"
        :class="transaction.type === 'in' ? 'card-inflow' : 'card-outflow'"
      >
        <div class="amount-left">
          <div
            class="tx-icon-circle"
            :class="transaction.type === 'in' ? 'circle-inflow' : 'circle-outflow'"
          >
            <AppIcon :name="transaction.type === 'in' ? 'arrow-down-left' : 'arrow-up-right'" :size="20" />
          </div>
          <div class="amount-meta">
            <span class="tx-type-label">
              {{ transaction.type === 'in' ? 'Pemasukan (Cash In)' : 'Pengeluaran (Cash Out)' }}
            </span>
            <div class="tx-amount-display">
              {{ transaction.type === 'in' ? '+' : '-' }} Rp {{ formatNumber(transaction.amount) }}
            </div>
          </div>
        </div>

        <div class="amount-right">
          <BaseBadge :variant="getSourceBadgeVariant(transaction.source)">
            {{ getSourceLabel(transaction.source) }}
          </BaseBadge>
        </div>
      </div>

      <!-- Information Grid -->
      <div class="tx-info-grid">
        <div class="info-tile">
          <span class="tile-label">Kategori</span>
          <span class="tile-value">{{ transaction.category?.name || '-' }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">Metode Pembayaran</span>
          <span class="tile-value text-uppercase">{{ formatPaymentMethod(transaction.payment_method) }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">Cabang Outlet</span>
          <span class="tile-value">{{ transaction.outlet?.name || '-' }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">Waktu Transaksi</span>
          <span class="tile-value font-mono">{{ formatDateTime(transaction.transaction_date) }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">Pencatat / Kasir</span>
          <span class="tile-value">{{ transaction.user?.name || 'Sistem POS' }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">ID Referensi</span>
          <span class="tile-value font-mono">
            {{ transaction.reference_id ? `#${transaction.reference_type?.split('\\').pop() || 'REF'}-${transaction.reference_id}` : 'Manual Input' }}
          </span>
        </div>
      </div>

      <!-- Catatan -->
      <div v-if="transaction.notes" class="tx-notes-tile">
        <span class="tile-label">Catatan / Keterangan</span>
        <p class="notes-content">{{ transaction.notes }}</p>
      </div>

      <!-- Modal Footer -->
      <div class="tx-modal-footer">
        <BaseButton
          v-if="transaction.source === 'manual'"
          variant="danger"
          size="sm"
          @click="$emit('delete', transaction.id)"
        >
          <template #icon><AppIcon name="trash" :size="14" /></template>
          Hapus Transaksi Kas
        </BaseButton>
        <span v-else class="system-note">
          Transaksi sinkronisasi otomatis POS tidak dapat dihapus manual.
        </span>

        <BaseButton
          variant="secondary"
          size="sm"
          @click="$emit('update:modelValue', false)"
        >
          Tutup
        </BaseButton>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseBadge from '../../../shared/components/ui/BaseBadge.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  transaction: {
    type: Object,
    default: null,
  },
})

defineEmits(['update:modelValue', 'delete'])

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(Number(num) || 0)
}

function formatDateTime(dt) {
  if (!dt) return '-'
  const d = new Date(dt)
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatPaymentMethod(m) {
  const map = {
    cash: 'Kas Laci (Tunai)',
    transfer: 'Transfer Bank',
    qris: 'QRIS Toko',
    card: 'Kartu Debit/EDC',
    ewallet: 'E-Wallet',
  }
  return map[m] || m || 'Kas'
}

function getSourceLabel(s) {
  const map = {
    manual: 'Input Manual',
    pos_sale: 'Otomatis POS (Penjualan)',
    pos_refund: 'Otomatis POS (Refund)',
    capital: 'Modal / Suntikan Dana',
  }
  return map[s] || s || 'Manual'
}

function getSourceBadgeVariant(s) {
  if (s === 'pos_sale') return 'success'
  if (s === 'pos_refund') return 'danger'
  if (s === 'capital') return 'primary'
  return 'neutral'
}
</script>

<style scoped>
.tx-detail-modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tx-amount-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-radius: var(--radius-lg);
  border: 1.5px solid;
  gap: 12px;
}

.card-inflow {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  border-color: #a7f3d0;
}

.card-outflow {
  background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
  border-color: #fecdd3;
}

.amount-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.tx-icon-circle {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
}

.circle-inflow {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  box-shadow: 0 2px 8px rgba(5, 150, 105, 0.3);
}

.circle-outflow {
  background: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
  box-shadow: 0 2px 8px rgba(225, 29, 72, 0.3);
}

.amount-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tx-type-label {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.card-inflow .tx-type-label {
  color: #047857;
}

.card-outflow .tx-type-label {
  color: #be123c;
}

.tx-amount-display {
  font-family: monospace;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
}

.card-inflow .tx-amount-display {
  color: #065f46;
}

.card-outflow .tx-amount-display {
  color: #9f1239;
}

.tx-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

@media (max-width: 500px) {
  .tx-info-grid {
    grid-template-columns: 1fr;
  }
}

.info-tile {
  background-color: var(--slate-50);
  border: 1px solid var(--border-app);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.tile-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.tile-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.35;
}

.text-uppercase {
  text-transform: uppercase;
}

.tx-notes-tile {
  background-color: var(--slate-50);
  border: 1px solid var(--border-app);
  border-radius: var(--radius-md);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notes-content {
  font-size: 13px;
  color: var(--text-main);
  line-height: 1.5;
  white-space: pre-wrap;
}

.tx-modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 14px;
  border-top: 1px solid var(--border-app);
  gap: 12px;
}

.system-note {
  font-size: 11.5px;
  color: var(--text-muted);
  font-style: italic;
}
</style>
