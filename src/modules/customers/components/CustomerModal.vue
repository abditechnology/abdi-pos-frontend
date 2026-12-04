<template>
  <BaseModal
    :model-value="modelValue"
    :title="isEdit ? 'Edit Data Pelanggan' : 'Daftarkan Pelanggan Baru'"
    size="md"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <form @submit.prevent="handleSubmit" class="modal-form">
      <div class="form-group">
        <label for="customer-name-input" class="form-label required">Nama Lengkap Pelanggan</label>
        <input
          id="customer-name-input"
          v-model="form.name"
          type="text"
          class="form-input"
          placeholder="Contoh: Budi Santoso"
          autocomplete="name"
          required
        />
      </div>

      <div class="form-grid-2">
        <div class="form-group">
          <label for="customer-phone-input" class="form-label required">Nomor WhatsApp / HP</label>
          <input
            id="customer-phone-input"
            v-model="form.phone"
            type="tel"
            class="form-input"
            placeholder="081234567890"
            autocomplete="tel"
            required
          />
        </div>

        <div class="form-group">
          <label for="customer-email-input" class="form-label">Email Pelanggan</label>
          <input
            id="customer-email-input"
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="nama@email.com"
            autocomplete="email"
          />
        </div>
      </div>

      <div class="form-grid-2">
        <div class="form-group">
          <label for="customer-birth-input" class="form-label">Tanggal Lahir</label>
          <input
            id="customer-birth-input"
            v-model="form.birth_date"
            type="date"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="customer-points-input" class="form-label">Poin Loyalitas Awal</label>
          <input
            id="customer-points-input"
            v-model.number="form.points"
            type="number"
            min="0"
            class="form-input"
            placeholder="0"
          />
        </div>
      </div>

      <div class="form-group">
        <label :for="referrerInputId" class="form-label">Direferensikan Oleh (Referred By Customer)</label>

        <div ref="comboboxRef" class="referrer-combobox">
          <div class="combobox-input-wrap" :class="{ 'is-open': isReferrerOpen }">
            <AppIcon name="search" :size="15" class="combobox-search-icon" />
            <input
              :id="referrerInputId"
              ref="referrerInputRef"
              v-model="referrerSearch"
              type="text"
              role="combobox"
              class="form-input combobox-input"
              placeholder="Cari nama, no. HP, atau kode referal..."
              autocomplete="off"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              :aria-expanded="String(isReferrerOpen)"
              :aria-controls="referrerListboxId"
              :aria-activedescendant="activeOptionId"
              aria-describedby="referrer-help-text"
              @focus="openReferrerDropdown"
              @input="handleReferrerSearchInput"
              @keydown="handleReferrerKeydown"
            />
            <button
              v-if="form.referred_by_customer_id !== null || referrerSearch"
              type="button"
              class="combobox-icon-btn"
              aria-label="Hapus pilihan referrer"
              title="Hapus pilihan"
              @click="clearReferrer"
            >
              <AppIcon name="x" :size="14" />
            </button>
            <button
              type="button"
              class="combobox-icon-btn"
              :aria-label="isReferrerOpen ? 'Tutup daftar pelanggan' : 'Buka daftar pelanggan'"
              @click="toggleReferrerDropdown"
            >
              <AppIcon name="chevron-down" :size="15" :class="{ 'rotate-180': isReferrerOpen }" />
            </button>
          </div>

          <div v-if="selectedReferrer" class="selected-referrer-chip">
            <span class="chip-badge">Terpilih</span>
            <span class="chip-name">{{ selectedReferrer.name }}</span>
            <span v-if="selectedReferrer.referralCode" class="chip-code">{{ selectedReferrer.referralCode }}</span>
            <span v-if="selectedReferrer.phone" class="chip-phone">• {{ selectedReferrer.phone }}</span>
          </div>

          <ul
            v-show="isReferrerOpen"
            :id="referrerListboxId"
            role="listbox"
            :class="['combobox-listbox', { 'is-upward': openUpward }]"
          >
            <li
              :id="`${referrerListboxId}-none`"
              role="option"
              :aria-selected="String(form.referred_by_customer_id === null)"
              :class="[
                'combobox-option combobox-option-none',
                { 'is-highlighted': highlightedIndex === 0, 'is-selected': form.referred_by_customer_id === null }
              ]"
              @mousedown.prevent="selectReferrer(null)"
              @mouseenter="highlightedIndex = 0"
            >
              <span>-- Tanpa Referrer (Tidak Ada) --</span>
            </li>

            <li v-if="filteredReferrers.length === 0" class="combobox-empty">
              Tidak ada pelanggan yang cocok dengan "{{ referrerSearch.trim() }}"
            </li>

            <li
              v-for="(c, idx) in filteredReferrers"
              :id="`${referrerListboxId}-opt-${c.id}`"
              :key="c.id"
              role="option"
              :aria-selected="String(form.referred_by_customer_id === c.id)"
              :class="[
                'combobox-option',
                { 'is-highlighted': highlightedIndex === idx + 1, 'is-selected': form.referred_by_customer_id === c.id }
              ]"
              @mousedown.prevent="selectReferrer(c)"
              @mouseenter="highlightedIndex = idx + 1"
            >
              <div class="option-main">
                <span class="option-name">{{ c.name }}</span>
                <span class="option-sub">
                  {{ c.phone || 'Tanpa No. HP' }} • ID: {{ c.id }}
                </span>
              </div>
              <span v-if="c.referralCode" class="option-ref-badge">{{ c.referralCode }}</span>
            </li>
          </ul>
        </div>

        <span id="referrer-help-text" class="form-help">
          Ketik nama, nomor HP, atau kode referal untuk mencari pelanggan yang mengajak member ini.
        </span>
      </div>

      <div class="modal-form-actions">
        <BaseButton variant="secondary" type="button" @click="$emit('update:modelValue', false)">
          Batal
        </BaseButton>
        <BaseButton variant="primary" type="submit" :loading="isSubmitting">
          {{ isEdit ? 'Simpan Perubahan' : 'Daftarkan Pelanggan' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import BaseModal from '@/shared/components/ui/BaseModal.vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import { useToast } from '@/shared/composables/useToast'
import { useCustomerStore } from '../stores/customerStore'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  customer: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'customer-saved'])

const toast = useToast()
const customerStore = useCustomerStore()

const isSubmitting = ref(false)
const isEdit = computed(() => !!props.customer)

const referrerInputId = 'customer-referrer-search'
const referrerListboxId = 'customer-referrer-listbox'
const comboboxRef = ref(null)
const referrerInputRef = ref(null)
const isReferrerOpen = ref(false)
const openUpward = ref(false)
const referrerSearch = ref('')
const highlightedIndex = ref(0)

const candidateReferrers = computed(() => {
  return (customerStore.customers || []).filter(c => {
    return !props.customer || Number(c.id) !== Number(props.customer.id)
  })
})

const selectedReferrer = computed(() => {
  if (!form.referred_by_customer_id) return null
  return candidateReferrers.value.find(
    c => Number(c.id) === Number(form.referred_by_customer_id)
  ) || null
})

const filteredReferrers = computed(() => {
  const q = referrerSearch.value.trim().toLowerCase()
  const selectedLabel = selectedReferrer.value
    ? formatReferrerDisplay(selectedReferrer.value).toLowerCase()
    : ''

  if (!q || (selectedReferrer.value && q === selectedLabel)) {
    return candidateReferrers.value
  }

  return candidateReferrers.value.filter(c => {
    const name = String(c.name || '').toLowerCase()
    const phone = String(c.phone || '').toLowerCase()
    const code = String(c.referralCode || '').toLowerCase()
    const idStr = String(c.id || '')
    return name.includes(q) || phone.includes(q) || code.includes(q) || idStr.includes(q)
  })
})

const activeOptionId = computed(() => {
  if (!isReferrerOpen.value) return undefined
  if (highlightedIndex.value === 0) return `${referrerListboxId}-none`
  const item = filteredReferrers.value[highlightedIndex.value - 1]
  return item ? `${referrerListboxId}-opt-${item.id}` : undefined
})

const form = reactive({
  name: '',
  phone: '',
  email: '',
  birth_date: '',
  points: 0,
  referred_by_customer_id: null
})

function formatReferrerDisplay(cust) {
  if (!cust) return ''
  return cust.referralCode ? `${cust.name} (${cust.referralCode})` : cust.name
}

function syncReferrerSearchFromSelection() {
  if (selectedReferrer.value) {
    referrerSearch.value = formatReferrerDisplay(selectedReferrer.value)
  } else if (props.customer?.referred_by_customer_id && props.customer?.referred_by_code) {
    referrerSearch.value = props.customer.referred_by_code
  } else {
    referrerSearch.value = ''
  }
}

// Declare resetForm BEFORE watch
function resetForm() {
  isReferrerOpen.value = false
  highlightedIndex.value = 0

  if (props.customer) {
    form.name = props.customer.name || ''
    form.phone = props.customer.phone || ''
    form.email = props.customer.email || ''
    form.birth_date = props.customer.birth_date || ''
    form.points = props.customer.points || 0
    form.referred_by_customer_id = props.customer.referred_by_customer_id || null
  } else {
    form.name = ''
    form.phone = ''
    form.email = ''
    form.birth_date = ''
    form.points = 0
    form.referred_by_customer_id = null
  }
  syncReferrerSearchFromSelection()
}

watch(
  () => [props.customer, props.modelValue],
  async ([, isOpen]) => {
    resetForm()
    if (isOpen && (!customerStore.customers || customerStore.customers.length === 0)) {
      await customerStore.fetchCustomers({ per_page: 100 })
      syncReferrerSearchFromSelection()
    }
  },
  { immediate: true }
)

function updateDropdownDirection() {
  const inputEl = referrerInputRef.value
  if (!inputEl) {
    openUpward.value = false
    return
  }
  const inputRect = inputEl.getBoundingClientRect()
  const modalBody = inputEl.closest('.modal-body')
  const containerBottom = modalBody
    ? modalBody.getBoundingClientRect().bottom
    : window.innerHeight
  const spaceBelow = containerBottom - inputRect.bottom
  const spaceAbove = modalBody
    ? inputRect.top - modalBody.getBoundingClientRect().top
    : inputRect.top

  openUpward.value = spaceBelow < 220 && spaceAbove > spaceBelow
}

function openReferrerDropdown() {
  updateDropdownDirection()
  isReferrerOpen.value = true
  highlightedIndex.value = 0
}

function toggleReferrerDropdown() {
  if (isReferrerOpen.value) {
    isReferrerOpen.value = false
  } else {
    openReferrerDropdown()
    referrerInputRef.value?.focus()
  }
}

function handleReferrerSearchInput() {
  if (!isReferrerOpen.value) {
    updateDropdownDirection()
  }
  isReferrerOpen.value = true
  highlightedIndex.value = filteredReferrers.value.length > 0 ? 1 : 0
}

function selectReferrer(customer) {
  if (!customer) {
    form.referred_by_customer_id = null
    referrerSearch.value = ''
  } else {
    form.referred_by_customer_id = customer.id
    referrerSearch.value = formatReferrerDisplay(customer)
  }
  isReferrerOpen.value = false
}

function clearReferrer() {
  form.referred_by_customer_id = null
  referrerSearch.value = ''
  highlightedIndex.value = 0
  referrerInputRef.value?.focus()
}

function handleReferrerKeydown(event) {
  if (event.isComposing) return

  const totalOptions = filteredReferrers.value.length + 1
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isReferrerOpen.value) {
      openReferrerDropdown()
    } else {
      highlightedIndex.value = (highlightedIndex.value + 1) % totalOptions
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!isReferrerOpen.value) {
      openReferrerDropdown()
    } else {
      highlightedIndex.value = (highlightedIndex.value - 1 + totalOptions) % totalOptions
    }
  } else if (event.key === 'Enter' && isReferrerOpen.value) {
    event.preventDefault()
    if (highlightedIndex.value === 0) {
      selectReferrer(null)
    } else {
      const picked = filteredReferrers.value[highlightedIndex.value - 1]
      if (picked) selectReferrer(picked)
    }
  } else if (event.key === 'Escape' && isReferrerOpen.value) {
    event.preventDefault()
    event.stopPropagation()
    isReferrerOpen.value = false
  }
}

function handleOutsideClick(event) {
  if (comboboxRef.value && !comboboxRef.value.contains(event.target)) {
    isReferrerOpen.value = false
    if (!form.referred_by_customer_id && referrerSearch.value) {
      referrerSearch.value = ''
    } else if (selectedReferrer.value) {
      referrerSearch.value = formatReferrerDisplay(selectedReferrer.value)
    }
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutsideClick)
})

async function handleSubmit() {
  if (!form.name.trim() || !form.phone.trim()) {
    toast.error('Nama dan nomor HP pelanggan wajib diisi!')
    return
  }

  isSubmitting.value = true
  try {
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      birth_date: form.birth_date || null,
      points: Number(form.points) || 0,
      referred_by_customer_id: form.referred_by_customer_id ? Number(form.referred_by_customer_id) : null
    }

    if (isEdit.value) {
      await customerStore.updateCustomer(props.customer.id, payload)
      toast.success('Data pelanggan berhasil diperbarui!')
    } else {
      await customerStore.addCustomer(payload)
      toast.success('Pelanggan baru berhasil didaftarkan!')
    }

    emit('update:modelValue', false)
    emit('customer-saved')
  } catch (err) {
    toast.error('Gagal menyimpan data pelanggan.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

@media (max-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-label {
  font-size: 0.825rem;
  font-weight: 600;
  color: #334155;
}

.form-label.required::after {
  content: ' *';
  color: #ef4444;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  color: #0f172a;
  background-color: #ffffff;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
}

.form-help {
  font-size: 0.75rem;
  color: #64748b;
  line-height: 1.4;
}

.referrer-combobox {
  position: relative;
}

.combobox-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.combobox-search-icon {
  position: absolute;
  left: 0.75rem;
  color: #94a3b8;
  pointer-events: none;
}

.combobox-input {
  padding-left: 2.2rem;
  padding-right: 4rem;
}

.combobox-icon-btn {
  position: absolute;
  right: 0.45rem;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  color: #64748b;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.combobox-icon-btn:nth-of-type(1):not(:last-of-type) {
  right: 2.15rem;
}

.combobox-icon-btn:hover {
  background-color: #f1f5f9;
  color: #0f172a;
}

.rotate-180 {
  transform: rotate(180deg);
  transition: transform 0.15s ease;
}

.selected-referrer-chip {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.4rem;
  padding: 0.3rem 0.6rem;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: var(--radius-md);
  font-size: 0.75rem;
  color: #1e3a8a;
}

.chip-badge {
  font-weight: 700;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #1d4ed8;
}

.chip-name {
  font-weight: 600;
}

.chip-code {
  font-family: var(--font-mono);
  font-weight: 700;
  background-color: #ffffff;
  border: 1px solid #bfdbfe;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  color: #1d4ed8;
}

.chip-phone {
  color: #475569;
}

.combobox-listbox {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 40;
  max-height: 220px;
  overflow-y: auto;
  margin: 0;
  padding: 0.35rem;
  list-style: none;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.06);
}

.combobox-listbox.is-upward {
  top: auto;
  bottom: calc(100% + 4px);
}

.combobox-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 0.65rem;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 0.825rem;
  color: #1e293b;
  transition: background-color 0.12s ease;
}

.combobox-option.is-highlighted {
  background-color: #f1f5f9;
}

.combobox-option.is-selected {
  background-color: #eff6ff;
  color: #1d4ed8;
}

.combobox-option-none {
  font-weight: 500;
  color: #64748b;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 0.25rem;
  padding-bottom: 0.55rem;
}

.option-main {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.option-name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.option-sub {
  font-size: 0.725rem;
  color: #64748b;
}

.option-ref-badge {
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: #1d4ed8;
  background-color: #eff6ff;
  border: 1px solid #dbeafe;
  padding: 0.125rem 0.45rem;
  border-radius: 5px;
}

.combobox-empty {
  padding: 0.85rem 0.75rem;
  text-align: center;
  font-size: 0.8rem;
  color: #64748b;
}

.modal-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}
</style>
