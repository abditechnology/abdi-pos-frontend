<template>
  <BaseModal
    :model-value="modelValue"
    :title="form.type === 'out' ? 'Catat Pengeluaran (Uang Keluar)' : 'Catat Pemasukan (Uang Masuk)'"
    :subtitle="form.type === 'out' ? 'Catat biaya operasional toko, belanja bahan baku, utilitas, atau kas kecil' : 'Catat modal awal kasir, suntikan dana, atau pemasukan non-POS'"
    size="md"
    @update:model-value="val => $emit('update:modelValue', val)"
    @close="resetForm"
  >
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Type Switcher Pill -->
      <div class="type-switcher-container">
        <label class="field-label">Jenis Arus Kas</label>
        <div class="type-pills">
          <button
            type="button"
            class="type-pill-btn out-pill"
            :class="{ active: form.type === 'out' }"
            @click="setType('out')"
          >
            <AppIcon name="arrow-up-right" :size="16" />
            <span>Uang Keluar (Biaya / Pengeluaran)</span>
          </button>
          <button
            type="button"
            class="type-pill-btn in-pill"
            :class="{ active: form.type === 'in' }"
            @click="setType('in')"
          >
            <AppIcon name="arrow-down-left" :size="16" />
            <span>Uang Masuk (Modal / Lainnya)</span>
          </button>
        </div>
      </div>

      <!-- Cabang / Outlet -->
      <div class="form-group">
        <label class="field-label">Cabang Outlet <span class="req">*</span></label>
        <select v-model="form.outlet_id" class="app-select" required>
          <option v-for="outlet in outletStore.outlets" :key="outlet.id" :value="outlet.id">
            {{ outlet.name }} ({{ outlet.code }})
          </option>
        </select>
      </div>

      <!-- Kategori -->
      <div class="form-group">
        <div class="flex justify-between items-center mb-1">
          <label class="field-label mb-0">Kategori Kas <span class="req">*</span></label>
          <button
            type="button"
            class="text-xs text-blue-600 hover:underline font-semibold"
            @click="$emit('open-category-modal', form.type)"
          >
            + Kategori Baru
          </button>
        </div>
        <select v-model="form.cashflow_category_id" class="app-select" required>
          <option :value="null" disabled>Pilih Kategori {{ form.type === 'out' ? 'Pengeluaran' : 'Pemasukan' }}</option>
          <option v-for="cat in availableCategories" :key="cat.id" :value="cat.id">
            {{ cat.name }} {{ cat.is_system ? '(Sistem)' : '' }}
          </option>
        </select>
        <p v-if="errors.cashflow_category_id" class="field-error">{{ errors.cashflow_category_id }}</p>
      </div>

      <!-- Nominal (Amount) -->
      <div class="form-group">
        <label class="field-label">Nominal (Rp) <span class="req">*</span></label>
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
            Rp
          </div>
          <input
            v-model="displayAmount"
            type="text"
            inputmode="numeric"
            class="app-input pl-11 font-mono font-bold text-base"
            :class="form.type === 'out' ? 'text-rose-600' : 'text-emerald-600'"
            placeholder="0"
            required
            @input="handleAmountInput"
          />
        </div>
        <p v-if="errors.amount" class="field-error">{{ errors.amount }}</p>

        <!-- Quick Amount Chips -->
        <div class="quick-chips mt-2">
          <button
            v-for="preset in quickAmounts"
            :key="preset"
            type="button"
            class="chip-btn"
            @click="setQuickAmount(preset)"
          >
            {{ formatPreset(preset) }}
          </button>
        </div>
      </div>

      <!-- Metode Pembayaran (Kas Laci vs Rekening Bank/Non-tunai) -->
      <div class="form-group">
        <label class="field-label">Sumber Kas / Metode Pembayaran <span class="req">*</span></label>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            v-for="m in paymentMethods"
            :key="m.value"
            type="button"
            class="method-btn"
            :class="{ active: form.payment_method === m.value }"
            @click="form.payment_method = m.value"
          >
            <AppIcon :name="m.icon" :size="16" />
            <span>{{ m.label }}</span>
          </button>
        </div>
        <p class="text-xs text-slate-400 mt-1">
          <span v-if="form.payment_method === 'cash'" class="text-amber-600 font-medium">
            ★ Berpengaruh langsung pada saldo fisik laci kasir (Cash Drawer).
          </span>
          <span v-else class="text-slate-500">
            Tercatat pada saldo non-tunai (rekening bank toko / e-wallet).
          </span>
        </p>
      </div>

      <!-- Tanggal & Waktu Transaksi -->
      <div class="form-group">
        <label class="field-label">Tanggal Transaksi</label>
        <input
          v-model="form.transaction_date"
          type="datetime-local"
          class="app-input text-sm"
        />
      </div>

      <!-- Catatan / Keterangan -->
      <div class="form-group">
        <label class="field-label">Catatan / Keterangan Lengkap</label>
        <textarea
          v-model="form.notes"
          rows="2"
          class="app-textarea"
          :placeholder="form.type === 'out' ? 'Contoh: Pembelian 5 botol sampo salon & cat rambut merk Matrix' : 'Contoh: Modal kembalian kasir shift pagi'"
        ></textarea>
      </div>

      <div class="modal-form-actions pt-2">
        <BaseButton
          variant="secondary"
          type="button"
          @click="$emit('update:modelValue', false)"
        >
          Batal
        </BaseButton>

        <BaseButton
          :variant="form.type === 'out' ? 'danger' : 'primary'"
          type="submit"
          :loading="cashflowStore.isSubmitting"
        >
          <template #icon>
            <AppIcon :name="form.type === 'out' ? 'arrow-up-right' : 'arrow-down-left'" :size="16" />
          </template>
          {{ form.type === 'out' ? 'Simpan Pengeluaran' : 'Simpan Pemasukan' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useCashflowStore } from '../stores/cashflowStore'
import { useOutletStore } from '../../../shared/stores/outletStore'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  initialType: {
    type: String,
    default: 'out',
  },
})

const emit = defineEmits(['update:modelValue', 'success', 'open-category-modal'])

const cashflowStore = useCashflowStore()
const outletStore = useOutletStore()

const displayAmount = ref('')
const errors = ref({})

const paymentMethods = [
  { value: 'cash', label: 'Kas Laci (Tunai)', icon: 'wallet' },
  { value: 'transfer', label: 'Transfer Bank', icon: 'credit-card' },
  { value: 'qris', label: 'QRIS Toko', icon: 'qr' },
  { value: 'card', label: 'Kartu Debit / EDC', icon: 'credit-card' },
]

const quickAmounts = [20000, 50000, 100000, 250000, 500000, 1000000]

const form = ref({
  type: 'out',
  outlet_id: outletStore.currentOutletId || 1,
  cashflow_category_id: null,
  amount: 0,
  payment_method: 'cash',
  transaction_date: getNowDateTimeLocal(),
  notes: '',
  attachment_path: '',
})

function getNowDateTimeLocal() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  const local = new Date(now.getTime() - offset)
  return local.toISOString().slice(0, 16)
}

function formatPreset(val) {
  if (val >= 1000000) return `${val / 1000000} Jt`
  if (val >= 1000) return `${val / 1000} Rb`
  return `${val}`
}

const availableCategories = computed(() => {
  return form.value.type === 'out'
    ? cashflowStore.outCategories
    : cashflowStore.inCategories
})

function setType(t) {
  form.value.type = t
  form.value.cashflow_category_id = null
  if (availableCategories.value.length > 0) {
    // Exclude system POS categories from default selection for manual entry
    const nonSystem = availableCategories.value.filter(c => !c.is_system)
    form.value.cashflow_category_id = nonSystem[0]?.id || availableCategories.value[0]?.id
  }
}

function handleAmountInput(e) {
  const raw = e.target.value.replace(/\D/g, '')
  const num = parseInt(raw, 10) || 0
  form.value.amount = num
  displayAmount.value = num > 0 ? new Intl.NumberFormat('id-ID').format(num) : ''
}

function setQuickAmount(val) {
  form.value.amount = val
  displayAmount.value = new Intl.NumberFormat('id-ID').format(val)
}

function resetForm() {
  form.value = {
    type: props.initialType || 'out',
    outlet_id: outletStore.currentOutletId || 1,
    cashflow_category_id: null,
    amount: 0,
    payment_method: 'cash',
    transaction_date: getNowDateTimeLocal(),
    notes: '',
    attachment_path: '',
  }
  displayAmount.value = ''
  errors.value = {}

  // Auto pick first valid category
  const list = form.value.type === 'out' ? cashflowStore.outCategories : cashflowStore.inCategories
  const nonSystem = list.filter(c => !c.is_system)
  if (nonSystem.length > 0) {
    form.value.cashflow_category_id = nonSystem[0].id
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      resetForm()
      setType(props.initialType || 'out')
    }
  }
)

async function handleSubmit() {
  errors.value = {}

  if (!form.value.outlet_id) {
    errors.value.outlet_id = 'Pilih cabang outlet'
  }
  if (!form.value.cashflow_category_id) {
    errors.value.cashflow_category_id = 'Pilih kategori kas'
  }
  if (!form.value.amount || form.value.amount <= 0) {
    errors.value.amount = 'Nominal harus lebih besar dari Rp 0'
  }

  if (Object.keys(errors.value).length > 0) return

  try {
    await cashflowStore.createTransaction({
      outlet_id: Number(form.value.outlet_id),
      cashflow_category_id: Number(form.value.cashflow_category_id),
      type: form.value.type,
      amount: Number(form.value.amount),
      payment_method: form.value.payment_method,
      transaction_date: form.value.transaction_date ? new Date(form.value.transaction_date).toISOString() : new Date().toISOString(),
      notes: form.value.notes?.trim() || null,
      attachment_path: form.value.attachment_path || null,
    })

    emit('update:modelValue', false)
    emit('success')
  } catch (e) {
    // Error handled in store toast
  }
}
</script>

<style scoped>
.field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
  display: block;
  margin-bottom: 6px;
}

.req {
  color: #ef4444;
}

.field-error {
  font-size: 11.5px;
  color: #ef4444;
  margin-top: 4px;
}

.type-switcher-container {
  padding-bottom: 4px;
}

.type-pills {
  display: flex;
  gap: 8px;
  background-color: var(--slate-100);
  padding: 4px;
  border-radius: var(--radius-lg);
}

.type-pill-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.type-pill-btn.active.out-pill {
  background-color: #fee2e2;
  color: #b91c1c;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.type-pill-btn.active.in-pill {
  background-color: #d1fae5;
  color: #047857;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.app-select,
.app-input,
.app-textarea {
  width: 100%;
  padding: 9px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  font-size: 13.5px;
  color: var(--text-main);
  outline: none;
  transition: border-color var(--duration-fast) ease;
}

.app-select:focus,
.app-input:focus,
.app-textarea:focus {
  border-color: var(--primary-500);
}

.quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip-btn {
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
  border-radius: var(--radius-full);
  background-color: var(--slate-100);
  color: var(--text-secondary);
  border: 1px solid var(--border-app);
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.chip-btn:hover {
  background-color: var(--primary-50);
  color: var(--primary-700);
  border-color: var(--primary-300);
}

.method-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.method-btn:hover {
  background-color: var(--slate-50);
}

.method-btn.active {
  border-color: var(--primary-600);
  background-color: var(--primary-50);
  color: var(--primary-700);
}

.modal-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid var(--border-app);
  padding-top: 16px;
}
</style>
