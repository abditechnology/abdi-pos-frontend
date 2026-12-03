<template>
  <BaseModal
    :model-value="modelValue"
    :title="isEdit ? 'Edit Akun Staf' : 'Daftarkan Staf Baru'"
    size="md"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="form-group">
        <label for="staff-name" class="form-label required">Nama Lengkap Staf</label>
        <input
          id="staff-name"
          v-model="form.name"
          type="text"
          class="form-input"
          placeholder="Contoh: Siti Rahayu"
          required
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label for="staff-email" class="form-label required">Alamat Email (Akun Login)</label>
          <input
            id="staff-email"
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="staf@bisnis.com"
            required
          />
        </div>

        <div class="form-group">
          <label for="staff-phone" class="form-label required">No. WhatsApp / HP</label>
          <input
            id="staff-phone"
            v-model="form.phone"
            type="tel"
            class="form-input"
            placeholder="081234567890"
            required
          />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label for="staff-role" class="form-label required">Peran / Hak Akses (RBAC)</label>
          <select id="staff-role" v-model="form.role" class="form-input" required>
            <option value="OWNER">Owner / Pemilik (Akses Penuh)</option>
            <option value="SUPERVISOR">Supervisor (Otorisasi Kas, Stok &amp; Laporan)</option>
            <option value="CASHIER">Kasir (Layanan POS &amp; Shift)</option>
            <option value="KITCHEN">Dapur (Kitchen Display System)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="staff-outlet" class="form-label required">Penugasan Cabang</label>
          <select id="staff-outlet" v-model="form.outletId" class="form-input" required>
            <option
              v-for="ot in outletStore.outlets"
              :key="ot.id"
              :value="ot.id"
            >
              {{ ot.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- Create Mode: Password with Eye Toggle -->
      <div v-if="!isEdit" class="form-group">
        <label for="staff-password" class="form-label required">Password</label>
        <div class="password-input-wrap">
          <input
            id="staff-password"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            class="form-input has-eye-toggle"
            placeholder="Minimal 8 karakter"
            autocomplete="new-password"
            minlength="8"
            required
          />
          <button
            type="button"
            class="eye-toggle-btn"
            :aria-pressed="showPassword"
            :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
            @click="showPassword = !showPassword"
          >
            <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
          </button>
        </div>
      </div>

      <!-- Edit Mode: Optional New Password & Confirmation with Eye Toggle -->
      <div v-else class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label for="staff-new-password" class="form-label">Password Baru (Opsional)</label>
          <div class="password-input-wrap">
            <input
              id="staff-new-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input has-eye-toggle"
              placeholder="Kosongkan jika tetap"
              autocomplete="new-password"
            />
            <button
              type="button"
              class="eye-toggle-btn"
              :aria-pressed="showPassword"
              :aria-label="showPassword ? 'Sembunyikan password baru' : 'Tampilkan password baru'"
              @click="showPassword = !showPassword"
            >
              <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
            </button>
          </div>
          <span class="field-hint">Minimal 8 karakter</span>
        </div>

        <div class="form-group">
          <label for="staff-confirm-password" class="form-label">Konfirmasi Password Baru</label>
          <div class="password-input-wrap">
            <input
              id="staff-confirm-password"
              v-model="form.passwordConfirmation"
              :type="showPasswordConfirm ? 'text' : 'password'"
              class="form-input has-eye-toggle"
              placeholder="Ulangi password baru"
              autocomplete="new-password"
            />
            <button
              type="button"
              class="eye-toggle-btn"
              :aria-pressed="showPasswordConfirm"
              :aria-label="showPasswordConfirm ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'"
              @click="showPasswordConfirm = !showPasswordConfirm"
            >
              <AppIcon :name="showPasswordConfirm ? 'eye-off' : 'eye'" :size="16" />
            </button>
          </div>
        </div>
      </div>

      <div class="modal-form-actions pt-2">
        <BaseButton variant="secondary" type="button" @click="$emit('update:modelValue', false)">
          Batal
        </BaseButton>
        <BaseButton variant="primary" type="submit" :loading="isSubmitting">
          {{ isEdit ? 'Simpan Perubahan' : 'Tambah Staf' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import BaseModal from '@/shared/components/ui/BaseModal.vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import { useStaffStore } from '../stores/staffStore'
import { useOutletStore } from '@/shared/stores/outletStore'
import { useToast } from '@/shared/composables/useToast'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  staff: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'staff-saved'])

const toast = useToast()
const staffStore = useStaffStore()
const outletStore = useOutletStore()

const isSubmitting = ref(false)
const showPassword = ref(false)
const showPasswordConfirm = ref(false)
const isEdit = computed(() => !!props.staff)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  role: 'CASHIER',
  outletId: 1,
  password: '',
  passwordConfirmation: ''
})

function resetForm() {
  showPassword.value = false
  showPasswordConfirm.value = false

  if (props.staff) {
    form.name = props.staff.name || ''
    form.email = props.staff.email || ''
    form.phone = props.staff.phone || ''
    form.role = ['OWNER', 'SUPERVISOR', 'CASHIER', 'KITCHEN'].includes(props.staff.role)
      ? props.staff.role
      : 'CASHIER'
    form.outletId = props.staff.outletId || outletStore.outlets[0]?.id || 1
    form.password = ''
    form.passwordConfirmation = ''
  } else {
    form.name = ''
    form.email = ''
    form.phone = ''
    form.role = 'CASHIER'
    form.outletId = outletStore.outlets[0]?.id || 1
    form.password = ''
    form.passwordConfirmation = ''
  }
}

watch(
  [() => props.staff, () => props.modelValue],
  ([, isOpen]) => {
    if (isOpen) {
      resetForm()
    }
  },
  { immediate: true }
)

async function handleSubmit() {
  if (!form.name.trim() || !form.email.trim()) {
    toast.error('Nama dan email staf wajib diisi!', 'Validasi')
    return
  }

  if (!isEdit.value) {
    if (!form.password || form.password.length < 8) {
      toast.error('Password awal akun staf minimal 8 karakter.', 'Validasi Password')
      return
    }
  } else if (form.password || form.passwordConfirmation) {
    if (form.password.length < 8) {
      toast.error('Password baru minimal 8 karakter.', 'Validasi Password')
      return
    }
    if (form.password !== form.passwordConfirmation) {
      toast.error('Konfirmasi password tidak cocok dengan password baru.', 'Validasi Password')
      return
    }
  }

  isSubmitting.value = true
  try {
    const assignedOutlet = outletStore.outlets.find(o => o.id === form.outletId)
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      outletId: form.outletId,
      outletName: assignedOutlet ? assignedOutlet.name : 'Semua Cabang'
    }

    if (!isEdit.value) {
      payload.password = form.password
    } else if (form.password) {
      payload.password = form.password
      payload.passwordConfirmation = form.passwordConfirmation
    }

    if (isEdit.value) {
      await staffStore.updateStaff(props.staff.id, payload)
      toast.success('Data staf berhasil diperbarui!', 'Berhasil')
    } else {
      await staffStore.addStaff(payload)
      toast.success(`Akun staf untuk "${payload.name}" berhasil dibuat!`, 'Berhasil')
    }

    emit('update:modelValue', false)
    emit('staff-saved')
  } catch (err) {
    const msg = err.getFirstError ? err.getFirstError() : (err.message || 'Gagal memproses data staf.')
    toast.error(msg, 'Gagal Menyimpan')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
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

.form-input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  background-color: #ffffff;
  color: #0f172a;
}

.form-input:focus {
  outline: none;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
}

.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.form-input.has-eye-toggle {
  padding-right: 2.5rem;
}

.eye-toggle-btn {
  position: absolute;
  right: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  transition: color var(--duration-fast) ease, background-color var(--duration-fast) ease;
}

.eye-toggle-btn:hover {
  color: #0284c7;
  background-color: #f1f5f9;
}

.eye-toggle-btn:focus-visible {
  outline: 2px solid #0284c7;
  outline-offset: 1px;
}

.field-hint {
  font-size: 0.725rem;
  color: #64748b;
}

.modal-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
