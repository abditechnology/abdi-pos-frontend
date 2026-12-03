<template>
  <main class="login-wrapper">
    <!-- Ambient Background Lighting -->
    <div class="ambient-glow glow-1" aria-hidden="true" />
    <div class="ambient-glow glow-2" aria-hidden="true" />

    <div class="login-container animate-fade-in">
      <!-- Left Brand Column (Clean & Minimal) -->
      <section class="brand-hero-panel" aria-label="Identitas Aplikasi">
        <div class="brand-header">
          <div class="brand-logo-glow">
            <AppIcon name="pos" :size="22" />
          </div>
          <div class="brand-text">
            <span class="brand-title">ABDI POS</span>
            <span class="brand-subtitle">Sistem Kasir &amp; Operasional Toko</span>
          </div>
        </div>

        <div class="hero-summary">
          <h2 class="hero-heading">Portal Akses Toko</h2>
          <p class="hero-desc">
            Masuk untuk mengakses kasir, stok cabang, dan operasional harian.
          </p>
        </div>

        <div class="hero-footer">
          <span class="version-tag">&copy; 2026 Abdi POS</span>
        </div>
      </section>

      <!-- Right Login Card Panel -->
      <section class="login-card-panel">
        <!-- Mobile Compact Brand -->
        <div class="mobile-brand">
          <div class="brand-logo-glow mobile-logo">
            <AppIcon name="pos" :size="18" />
          </div>
          <span class="mobile-brand-title">ABDI POS</span>
        </div>

        <div class="login-card-header">
          <h1 id="login-heading" class="login-title">Masuk ke Akun</h1>
          <p class="login-subtitle">Masukkan email dan kata sandi Anda untuk melanjutkan.</p>
        </div>

        <BaseAlert
          v-if="authError"
          variant="danger"
          :message="authError"
          :dismissible="true"
          @dismiss="authError = ''"
        />

        <!-- Login Form -->
        <form
          method="POST"
          novalidate
          aria-labelledby="login-heading"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <BaseInput
            id="login-email"
            ref="emailInputRef"
            v-model="form.email"
            name="email"
            type="email"
            label="Alamat Email"
            placeholder="nama@bisnis.com"
            autocomplete="username"
            spellcheck="false"
            autocapitalize="none"
            autocorrect="off"
            enterkeyhint="next"
            :required="true"
            :error="errors.email"
            @update:model-value="clearFieldError('email')"
          >
            <template #prefix><AppIcon name="mail" :size="16" /></template>
          </BaseInput>

          <BaseInput
            id="login-password"
            ref="passwordInputRef"
            v-model="form.password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            label="Kata Sandi"
            placeholder="Masukkan kata sandi"
            autocomplete="current-password"
            enterkeyhint="done"
            :required="true"
            :error="errors.password"
            @update:model-value="clearFieldError('password')"
          >
            <template #prefix><AppIcon name="lock" :size="16" /></template>
            <template #suffix>
              <button
                type="button"
                class="eye-btn"
                :aria-pressed="showPassword"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                @click="showPassword = !showPassword"
              >
                <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
              </button>
            </template>
          </BaseInput>

          <div class="form-options-row">
            <label for="remember-me" class="remember-checkbox-label">
              <input
                id="remember-me"
                v-model="form.remember"
                name="remember"
                type="checkbox"
                class="custom-checkbox"
              />
              <span>Ingat saya</span>
            </label>

            <button
              type="button"
              class="forgot-link"
              @click="isForgotModalOpen = true"
            >
              Lupa Kata Sandi?
            </button>
          </div>

          <BaseButton
            variant="primary"
            size="lg"
            :block="true"
            type="submit"
            :loading="isLoading"
          >
            Masuk
          </BaseButton>
        </form>
      </section>
    </div>

    <!-- Forgot Password Modal -->
    <BaseModal
      v-model="isForgotModalOpen"
      title="Atur Ulang Kata Sandi"
      subtitle="Masukkan email terdaftar untuk menerima tautan pemulihan"
      size="sm"
    >
      <form class="forgot-modal-form" @submit.prevent="handleForgotPassword">
        <BaseInput
          id="forgot-email"
          v-model="forgotEmail"
          name="forgot_email"
          type="email"
          label="Email Akun"
          placeholder="nama@bisnis.com"
          autocomplete="email"
          spellcheck="false"
          autocapitalize="none"
          autocorrect="off"
          :required="true"
        >
          <template #prefix><AppIcon name="mail" :size="16" /></template>
        </BaseInput>

        <div class="forgot-modal-actions">
          <BaseButton variant="secondary" @click="isForgotModalOpen = false">Batal</BaseButton>
          <BaseButton variant="primary" type="submit">Kirim Tautan Reset</BaseButton>
        </div>
      </form>
    </BaseModal>

    <ToastContainer />
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../../shared/stores/authStore'
import { useToast } from '../../../shared/composables/useToast'
import { canAccessRoles } from '../../../shared/utils/accessControl'
import BaseAlert from '../../../shared/components/ui/BaseAlert.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseInput from '../../../shared/components/ui/BaseInput.vue'
import BaseModal from '../../../shared/components/ui/BaseModal.vue'
import ToastContainer from '../../../shared/components/ui/ToastContainer.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const emailInputRef = ref(null)
const passwordInputRef = ref(null)

const isLoading = ref(false)
const showPassword = ref(false)
const isForgotModalOpen = ref(false)
const forgotEmail = ref('')
const authError = ref('')

const form = ref({
  email: '',
  password: '',
  remember: false
})

const errors = ref({})

const clearFieldError = (field) => {
  if (errors.value[field]) {
    delete errors.value[field]
  }
  if (authError.value) {
    authError.value = ''
  }
}

const resolvePostLoginTarget = (loggedUser) => {
  const requestedRedirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const isSafeRelativePath = requestedRedirect.startsWith('/') && !requestedRedirect.startsWith('//')

  if (isSafeRelativePath && requestedRedirect !== '/login') {
    const resolved = router.resolve(requestedRedirect)
    const requiresSuperadmin = resolved.matched.some(record => record.meta?.requiresSuperadmin)
    const allowedRoles = [...resolved.matched].reverse().find(record => Array.isArray(record.meta?.allowedRoles))?.meta?.allowedRoles
    if (canAccessRoles(loggedUser, allowedRoles, { requiresSuperadmin })) {
      return requestedRedirect
    }
  }

  if (loggedUser?.roleCode === 'superadmin') return '/platform/dashboard'
  if (loggedUser?.roleCode === 'cashier') return '/pos'
  return '/app/dashboard'
}

const handleLogin = async () => {
  errors.value = {}
  authError.value = ''

  const trimmedEmail = form.value.email.trim()
  if (!trimmedEmail) {
    errors.value.email = 'Email wajib diisi'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.value.email = 'Format email tidak valid'
  }

  if (!form.value.password) {
    errors.value.password = 'Kata sandi wajib diisi'
  }

  if (errors.value.email) {
    emailInputRef.value?.focus()
    return
  }
  if (errors.value.password) {
    passwordInputRef.value?.focus()
    return
  }

  isLoading.value = true
  try {
    const loggedUser = await authStore.login(trimmedEmail, form.value.password, form.value.remember)
    router.replace(resolvePostLoginTarget(loggedUser))
  } catch (err) {
    authError.value = err.message || 'Login gagal, periksa email dan kata sandi.'
  } finally {
    isLoading.value = false
  }
}

const handleForgotPassword = () => {
  if (!forgotEmail.value.trim()) return
  toast.success(`Instruksi pemulihan telah dikirim ke ${forgotEmail.value.trim()}.`, 'Email Terkirim')
  isForgotModalOpen.value = false
  forgotEmail.value = ''
}
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #070d18;
  position: relative;
  overflow: hidden;
  padding: 24px;
}

/* Ambient glow orbs */
.ambient-glow {
  position: absolute;
  border-radius: var(--radius-full);
  filter: blur(120px);
  pointer-events: none;
  opacity: 0.35;
}

.glow-1 {
  width: 480px;
  height: 480px;
  background: radial-gradient(circle, #2563eb 0%, transparent 70%);
  top: -120px;
  left: -120px;
}

.glow-2 {
  width: 420px;
  height: 420px;
  background: radial-gradient(circle, #6366f1 0%, transparent 70%);
  bottom: -120px;
  right: -120px;
}

/* Container */
.login-container {
  position: relative;
  z-index: 10;
  display: flex;
  width: 100%;
  max-width: 880px;
  background-color: #0e172a;
  border: 1px solid #1e293b;
  border-radius: var(--radius-2xl);
  box-shadow: 0 25px 60px -12px rgba(0, 0, 0, 0.7);
  overflow: hidden;
}

/* Brand Left Panel */
.brand-hero-panel {
  flex: 0.92;
  padding: 40px 36px;
  background: linear-gradient(145deg, #0b1325 0%, #101c38 100%);
  border-right: 1px solid #1e293b;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
}

.brand-header {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-logo-glow {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(37, 99, 235, 0.45);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-size: 19px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: 0.05em;
}

.brand-subtitle {
  font-size: 12px;
  color: #93c5fd;
  font-weight: 500;
}

.hero-summary {
  margin: auto 0;
}

.hero-heading {
  font-size: 22px;
  font-weight: 700;
  color: #f8fafc;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.hero-desc {
  font-size: 13.5px;
  color: #94a3b8;
  margin-top: 10px;
  line-height: 1.6;
}

.hero-footer {
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.version-tag {
  font-size: 11.5px;
  color: #64748b;
  font-weight: 500;
}

/* Right Login Card Panel */
.login-card-panel {
  flex: 1.15;
  padding: 44px 40px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.mobile-brand {
  display: none;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.mobile-logo {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}

.mobile-brand-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: 0.04em;
}

.login-card-header {
  margin-bottom: 24px;
}

.login-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.login-subtitle {
  font-size: 13.5px;
  color: var(--text-secondary);
  margin-top: 6px;
  line-height: 1.5;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.eye-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 6px;
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  cursor: pointer;
  transition: color var(--duration-fast) ease;
}

.eye-btn:hover {
  color: var(--primary-600);
}

.eye-btn:focus-visible {
  outline: 2px solid var(--primary-600);
  outline-offset: 1px;
}

.form-options-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 4px;
}

.remember-checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px 0;
}

.custom-checkbox {
  width: 16px;
  height: 16px;
  accent-color: var(--primary-600);
  cursor: pointer;
}

.forgot-link {
  background: none;
  border: none;
  color: var(--primary-600);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 0;
  border-radius: var(--radius-sm);
}

.forgot-link:hover {
  text-decoration: underline;
}

.forgot-link:focus-visible {
  outline: 2px solid var(--primary-600);
  outline-offset: 2px;
}

.forgot-modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.forgot-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

@media (max-width: 820px) {
  .login-container {
    flex-direction: column;
    max-width: 440px;
  }
  .brand-hero-panel {
    display: none;
  }
  .mobile-brand {
    display: flex;
  }
  .login-card-panel {
    padding: 32px 24px;
  }
}
</style>
