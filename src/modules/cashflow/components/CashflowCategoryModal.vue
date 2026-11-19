<template>
  <BaseModal
    :model-value="modelValue"
    :title="isEdit ? 'Ubah Kategori Kas' : 'Tambah Kategori Kas Baru'"
    :subtitle="isEdit ? `Kategori: ${form.name}` : 'Buat kategori pemasukan atau pengeluaran kustom untuk toko/cabang Anda'"
    size="sm"
    @update:model-value="val => $emit('update:modelValue', val)"
    @close="resetForm"
  >
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Tipe Kategori -->
      <div v-if="!isEdit" class="form-group">
        <label class="field-label">Tipe Kategori <span class="req">*</span></label>
        <div class="flex gap-2">
          <button
            type="button"
            class="flex-1 py-2 px-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            :class="form.type === 'out' ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-slate-50 border-slate-200 text-slate-600'"
            @click="form.type = 'out'"
          >
            <AppIcon name="arrow-up-right" :size="14" />
            Pengeluaran (Biaya)
          </button>
          <button
            type="button"
            class="flex-1 py-2 px-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            :class="form.type === 'in' ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-600'"
            @click="form.type = 'in'"
          >
            <AppIcon name="arrow-down-left" :size="14" />
            Pemasukan (Inflow)
          </button>
        </div>
      </div>

      <!-- Nama Kategori -->
      <div class="form-group">
        <label class="field-label">Nama Kategori <span class="req">*</span></label>
        <input
          v-model="form.name"
          type="text"
          class="app-input"
          :placeholder="form.type === 'out' ? 'Contoh: Bahan Kimia Salon / Cat Rambut' : 'Contoh: Pendapatan Kursus Salon'"
          required
        />
        <p v-if="errors.name" class="field-error">{{ errors.name }}</p>
      </div>

      <!-- Deskripsi -->
      <div class="form-group">
        <label class="field-label">Deskripsi Singkat (Opsional)</label>
        <textarea
          v-model="form.description"
          rows="2"
          class="app-textarea"
          placeholder="Keterangan alokasi biaya atau pemasukan ini..."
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
          variant="primary"
          type="submit"
          :loading="isSubmitting"
        >
          {{ isEdit ? 'Simpan Perubahan' : 'Buat Kategori' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useCashflowStore } from '../stores/cashflowStore'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  categoryData: {
    type: Object,
    default: null,
  },
  defaultType: {
    type: String,
    default: 'out',
  },
})

const emit = defineEmits(['update:modelValue', 'success'])

const cashflowStore = useCashflowStore()
const isEdit = ref(false)
const isSubmitting = ref(false)
const errors = ref({})

const form = ref({
  id: null,
  name: '',
  type: 'out',
  description: '',
})

function resetForm() {
  form.value = {
    id: null,
    name: '',
    type: props.defaultType || 'out',
    description: '',
  }
  errors.value = {}
  isEdit.value = false
}

watch(
  () => props.categoryData,
  (val) => {
    if (val) {
      isEdit.value = true
      form.value = {
        id: val.id,
        name: val.name || '',
        type: val.type || 'out',
        description: val.description || '',
      }
    } else {
      isEdit.value = false
      resetForm()
    }
  },
  { immediate: true }
)

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen && !props.categoryData) {
      resetForm()
    }
  }
)

async function handleSubmit() {
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Nama kategori wajib diisi'
    return
  }

  isSubmitting.value = true
  try {
    if (isEdit.value && form.value.id) {
      await cashflowStore.updateCategory(form.value.id, {
        name: form.value.name.trim(),
        description: form.value.description?.trim() || null,
      })
    } else {
      await cashflowStore.createCategory({
        name: form.value.name.trim(),
        type: form.value.type,
        description: form.value.description?.trim() || null,
      })
    }

    emit('update:modelValue', false)
    emit('success')
  } catch (e) {
    // Error handled in store toast
  } finally {
    isSubmitting.value = false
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

.app-input:focus,
.app-textarea:focus {
  border-color: var(--primary-500);
}

.modal-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid var(--border-app);
  padding-top: 16px;
}
</style>
