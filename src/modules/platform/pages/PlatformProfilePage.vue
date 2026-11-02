<template>
  <div class="platform-profile-page space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Profil & Pengaturan Superadmin</h1>
        <p class="page-subtitle">
          Kelola identitas pemilik platform SaaS, keamanan sistem akun root, dan preferensi operasional ekosistem Abdi POS.
        </p>
      </div>
    </div>

    <!-- Hero Card Profile Superadmin -->
    <section class="profile-hero-card base-card">
      <div class="hero-cover-pattern" />

      <div class="hero-body">
        <div class="profile-avatar-container">
          <img
            :src="platformStore.superadmin.avatar"
            :alt="platformStore.superadmin.name"
            class="hero-avatar-img"
          />
          <button
            type="button"
            class="avatar-camera-btn"
            title="Ubah Foto Profil"
            @click="openEditModal"
          >
            <AppIcon name="camera" :size="16" />
          </button>
        </div>

        <div class="hero-user-details">
          <div class="user-name-row">
            <h2 class="user-display-name">{{ platformStore.superadmin.name }}</h2>
            <BaseBadge variant="purple" size="md">
              <AppIcon name="shield" :size="12" class="mr-1" />
              {{ platformStore.superadmin.role }}
            </BaseBadge>
          </div>

          <p class="user-title-line">
            <AppIcon name="sparkles" :size="15" />
            <span>{{ platformStore.superadmin.title }}</span>
            <span class="dot-separator">•</span>
            <span class="user-location-tag">{{ platformStore.superadmin.location }}</span>
          </p>

          <div class="user-chips-row">
            <span class="chip-item">
              <AppIcon name="mail" :size="13" />
              {{ platformStore.superadmin.email }}
            </span>
            <span class="chip-item">
              <AppIcon name="phone" :size="13" />
              {{ platformStore.superadmin.phone }}
            </span>
            <span class="chip-item">
              <AppIcon name="clock" :size="13" />
              Bergabung sejak {{ platformStore.superadmin.joinDate }}
            </span>
          </div>
        </div>

        <!-- Quick Top Actions (Referenced from Tenant Profile Page) -->
        <div class="hero-actions">
          <BaseButton variant="primary" size="md" @click="openEditModal">
            <template #icon><AppIcon name="settings" :size="16" /></template>
            Ubah Data Profil
          </BaseButton>

          <BaseButton variant="outline" size="md" @click="openPasswordModal">
            <template #icon><AppIcon name="lock" :size="16" /></template>
            Ganti Password
          </BaseButton>

          <router-link to="/app/dashboard" class="header-link-btn">
            <AppIcon name="store" :size="16" />
            <span>Mode Tenant</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- 4 Overview Metric Cards -->
    <div class="metrics-grid-4">
      <div class="stat-card">
        <div class="stat-icon-halo halo-purple">
          <AppIcon name="shield" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Hak Akses Superadmin</span>
          <span class="stat-value text-purple-700">Root Access</span>
          <span class="stat-sub">Level 0 (Tanpa Batasan)</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-halo halo-blue">
          <AppIcon name="store" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Tenant Terdaftar</span>
          <span class="stat-value">{{ platformStore.totalTenants }} Bisnis</span>
          <span class="stat-sub">{{ platformStore.activeTenants }} tenant aktif berlangganan</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-halo halo-emerald">
          <AppIcon name="chart" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Pendapatan MRR SaaS</span>
          <span class="stat-value font-mono text-emerald-700">Rp {{ formatNumber(platformStore.totalMRR) }}</span>
          <span class="stat-sub">Total tagihan bulanan berulang</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-halo halo-cyan">
          <AppIcon name="lock" :size="24" />
        </div>
        <div class="stat-body">
          <span class="stat-label">Status Keamanan 2FA</span>
          <span class="stat-value text-cyan-700">
            {{ platformStore.superadmin.twoFactorEnabled ? 'Aktif & Aman' : 'Nonaktif' }}
          </span>
          <span class="stat-sub">Autentikasi dua faktor aktif</span>
        </div>
      </div>
    </div>

    <!-- Tabs Navigation Bar -->
    <div class="tabs-nav-bar base-card">
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'profile' }"
        @click="activeTab = 'profile'"
      >
        <AppIcon name="user" :size="16" />
        <span>Data Pribadi & Kontak</span>
      </button>

      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'security' }"
        @click="activeTab = 'security'"
      >
        <AppIcon name="lock" :size="16" />
        <span>Keamanan & Sesi Root</span>
      </button>

      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'preferences' }"
        @click="activeTab = 'preferences'"
      >
        <AppIcon name="settings" :size="16" />
        <span>Preferensi Platform SaaS</span>
      </button>
    </div>

    <!-- TAB 1: DATA PRIBADI & KONTAK -->
    <div v-if="activeTab === 'profile'" class="tab-pane base-card">
      <div class="pane-header">
        <h3 class="pane-title">Informasi Profil Pemilik Platform</h3>
        <p class="pane-subtitle">Data ini digunakan untuk identifikasi akun Superadmin SaaS dan tanda tangan digital faktur.</p>
      </div>

      <form @submit.prevent="saveProfileForm" class="space-y-4 max-w-3xl">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="profileForm.name"
            label="Nama Lengkap"
            placeholder="Abdulloh Najib"
            :required="true"
          />

          <BaseInput
            v-model="profileForm.email"
            label="Email Superadmin"
            type="email"
            placeholder="admin@abdipos.com"
            :required="true"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="profileForm.phone"
            label="Nomor WhatsApp / HP"
            placeholder="0812-3456-7890"
            :required="true"
          />

          <BaseInput
            v-model="profileForm.title"
            label="Jabatan / Title"
            placeholder="Platform Architect & CEO"
            :required="true"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="profileForm.location"
            label="Kota / Wilayah"
            placeholder="Tulungagung, Jawa Timur, ID"
            :required="true"
          />

          <BaseInput
            v-model="profileForm.address"
            label="Alamat Operasional Kantor"
            placeholder="Jl. Pahlawan No. 88, Kedungwaru, Tulungagung"
          />
        </div>

        <div class="pt-4 border-t border-slate-100 flex justify-end">
          <BaseButton variant="primary" size="md" type="submit" :loading="isSavingProfile">
            <template #icon><AppIcon name="check" :size="16" /></template>
            Simpan Perubahan Profil
          </BaseButton>
        </div>
      </form>
    </div>

    <!-- TAB 2: KEAMANAN & SESI ROOT -->
    <div v-if="activeTab === 'security'" class="tab-pane space-y-6">
      <!-- 2FA & Password Status Card -->
      <BaseCard>
        <div class="pane-header mb-5">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <AppIcon name="shield" :size="18" />
            </div>
            <div>
              <h3 class="pane-title">Keamanan Autentikasi Root</h3>
              <p class="pane-subtitle">Proteksi lapis ganda untuk mencegah akses yang tidak sah ke konsol manajemen SaaS.</p>
            </div>
          </div>
        </div>

        <div class="space-y-4 divide-y divide-slate-100">
          <!-- 2FA Toggle -->
          <div class="setting-item-row pt-2">
            <div class="setting-item-leading">
              <div class="setting-icon-box bg-indigo-50 text-indigo-600">
                <AppIcon name="shield" :size="20" />
              </div>
              <div class="setting-item-text">
                <div class="flex items-center gap-2">
                  <h4 class="setting-item-title">Autentikasi Dua Faktor (2FA)</h4>
                  <BaseBadge :variant="platformStore.superadmin.twoFactorEnabled ? 'success' : 'neutral'" size="sm">
                    {{ platformStore.superadmin.twoFactorEnabled ? '2FA Aktif' : 'Nonaktif' }}
                  </BaseBadge>
                </div>
                <p class="setting-item-desc">Wajibkan kode OTP dari Google Authenticator atau Microsoft Authenticator saat login Superadmin.</p>
              </div>
            </div>
            <div class="setting-item-action">
              <label class="modern-switch">
                <input
                  type="checkbox"
                  v-model="platformStore.superadmin.twoFactorEnabled"
                  @change="handle2faToggle"
                />
                <span class="switch-track"><span class="switch-thumb"></span></span>
              </label>
            </div>
          </div>

          <!-- Password change quick button -->
          <div class="setting-item-row pt-4">
            <div class="setting-item-leading">
              <div class="setting-icon-box bg-emerald-50 text-emerald-600">
                <AppIcon name="lock" :size="20" />
              </div>
              <div class="setting-item-text">
                <div class="flex items-center gap-2">
                  <h4 class="setting-item-title">Kata Sandi Akun Superadmin</h4>
                  <span class="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Kuat & Terlindungi</span>
                </div>
                <p class="setting-item-desc">Terakhir diperbarui: 11 Oktober 2026 (Disarankan ganti berkala setiap 90 hari).</p>
              </div>
            </div>
            <div class="setting-item-action">
              <BaseButton variant="outline" size="sm" @click="openPasswordModal">
                <template #icon><AppIcon name="lock" :size="14" /></template>
                Ganti Kata Sandi
              </BaseButton>
            </div>
          </div>

          <!-- Session Timeout (Custom Styled Select) -->
          <div class="setting-item-row pt-4">
            <div class="setting-item-leading">
              <div class="setting-icon-box bg-blue-50 text-blue-600">
                <AppIcon name="clock" :size="20" />
              </div>
              <div class="setting-item-text">
                <h4 class="setting-item-title">Batas Waktu Sesi Login (Session Timeout)</h4>
                <p class="setting-item-desc">Sesi browser root akan otomatis logout secara aman jika tidak ada interaksi dalam rentang waktu ini.</p>
              </div>
            </div>
            <div class="setting-item-action">
              <div class="select-field-box">
                <AppIcon name="clock" :size="14" class="select-lead-icon" />
                <select
                  v-model="platformStore.superadmin.sessionTimeout"
                  class="custom-modern-select"
                  @change="handleTimeoutChange"
                >
                  <option value="8 Jam">8 Jam (Shift Harian)</option>
                  <option value="24 Jam">24 Jam (Rekomendasi)</option>
                  <option value="7 Hari">7 Hari (Maksimal)</option>
                  <option value="30 Hari">30 Hari (Long-lived)</option>
                </select>
                <AppIcon name="chevron-down" :size="14" class="select-trail-icon" />
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Active Sessions List -->
      <BaseCard>
        <div class="pane-header-with-action mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <AppIcon name="shield" :size="18" />
            </div>
            <div>
              <h3 class="pane-title">Sesi Login Aktif Superadmin</h3>
              <p class="pane-subtitle">Perangkat yang saat ini terautentikasi ke konsol Superadmin SaaS.</p>
            </div>
          </div>
          <BaseButton variant="outline" size="sm" class="btn-danger-outline" @click="revokeOtherSessions">
            <template #icon><AppIcon name="log-out" :size="14" /></template>
            Putuskan Sesi Lain
          </BaseButton>
        </div>

        <div class="sessions-stack">
          <div
            v-for="session in platformStore.superadmin.activeSessions"
            :key="session.id"
            :class="['session-card-box', { 'session-card-current': session.current }]"
          >
            <div class="session-main-wrap">
              <div :class="['session-device-icon', session.current ? 'icon-current' : 'icon-other']">
                <AppIcon :name="session.device.includes('iPhone') ? 'phone' : 'shield'" :size="20" />
              </div>
              <div class="session-info">
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="session-device-name">{{ session.device }}</h4>
                  <BaseBadge v-if="session.current" variant="success" size="sm" :dot="true" :pulse="true">
                    Device Ini (Aktif Sekarang)
                  </BaseBadge>
                  <span v-else class="session-other-badge">Sesi Sekunder</span>
                </div>
                <div class="session-meta-tags">
                  <span class="meta-tag">
                    <AppIcon name="globe" :size="12" />
                    IP: {{ session.ip }}
                  </span>
                  <span class="meta-separator">•</span>
                  <span class="meta-tag">
                    <AppIcon name="map-pin" :size="12" />
                    {{ session.location }}
                  </span>
                  <span class="meta-separator">•</span>
                  <span class="meta-tag">
                    <AppIcon name="clock" :size="12" />
                    {{ session.time }}
                  </span>
                </div>
              </div>
            </div>

            <div v-if="!session.current" class="session-action-col">
              <button
                type="button"
                class="terminate-session-btn"
                title="Putuskan sesi perangkat ini"
                @click="terminateSession(session.id)"
              >
                <AppIcon name="trash" :size="14" />
                <span>Putuskan</span>
              </button>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- TAB 3: PREFERENSI PLATFORM SAAS -->
    <div v-if="activeTab === 'preferences'" class="tab-pane space-y-6">
      <!-- Maintenance Mode Card -->
      <BaseCard>
        <div class="pane-header mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AppIcon name="alert-triangle" :size="18" />
            </div>
            <div>
              <h3 class="pane-title">Status Operasional & Pemeliharaan</h3>
              <p class="pane-subtitle">Kontrol akses global tenant saat pembaruan infrastruktur SaaS berlangsung.</p>
            </div>
          </div>
        </div>

        <div class="setting-item-row border rounded-xl p-4 bg-slate-50/60">
          <div class="setting-item-leading">
            <div class="setting-item-text">
              <div class="flex items-center gap-2 mb-1">
                <h4 class="setting-item-title">Mode Pemeliharaan (Maintenance Mode)</h4>
                <BaseBadge :variant="platformStore.superadmin.maintenanceMode ? 'danger' : 'neutral'" size="sm">
                  {{ platformStore.superadmin.maintenanceMode ? 'SISTEM DITUTUP SEMENTARA' : 'SISTEM NORMAL' }}
                </BaseBadge>
              </div>
              <p class="setting-item-desc">
                Jika diaktifkan, seluruh tenant toko dan storefront publik akan dialihkan ke layar pemeliharaan sementara. Hanya akun root Superadmin yang dapat mengakses sistem.
              </p>
            </div>
          </div>
          <div class="setting-item-action">
            <label class="modern-switch">
              <input
                type="checkbox"
                v-model="platformStore.superadmin.maintenanceMode"
                @change="handleMaintenanceToggle"
              />
              <span class="switch-track"><span class="switch-thumb"></span></span>
            </label>
          </div>
        </div>
      </BaseCard>

      <!-- Email Notifications Card -->
      <BaseCard>
        <div class="pane-header mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <AppIcon name="bell" :size="18" />
            </div>
            <div>
              <h3 class="pane-title">Notifikasi Email Masuk ke Superadmin</h3>
              <p class="pane-subtitle">Konfigurasikan notifikasi email otomatis untuk event bisnis dan peringatan penting sistem.</p>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <!-- Notification 1 -->
          <div class="notification-pref-card">
            <div class="pref-leading">
              <div class="pref-icon-box bg-blue-50 text-blue-600">
                <AppIcon name="store" :size="18" />
              </div>
              <div>
                <h4 class="pref-title">Pendaftaran Tenant Bisnis Baru</h4>
                <p class="pref-desc">Kirim notifikasi email instan saat ada calon tenant baru mendaftar akun atau memulai masa trial.</p>
              </div>
            </div>
            <label class="modern-switch">
              <input
                type="checkbox"
                v-model="platformStore.superadmin.emailNotifications.newTenant"
              />
              <span class="switch-track"><span class="switch-thumb"></span></span>
            </label>
          </div>

          <!-- Notification 2 -->
          <div class="notification-pref-card">
            <div class="pref-leading">
              <div class="pref-icon-box bg-emerald-50 text-emerald-600">
                <AppIcon name="credit-card" :size="18" />
              </div>
              <div>
                <h4 class="pref-title">Pembayaran Paket Langganan Berhasil</h4>
                <p class="pref-desc">Kirim bukti transaksi dan rekonsiliasi saat tenant membayar tagihan bulanan atau tahunan.</p>
              </div>
            </div>
            <label class="modern-switch">
              <input
                type="checkbox"
                v-model="platformStore.superadmin.emailNotifications.subscriptionPaid"
              />
              <span class="switch-track"><span class="switch-thumb"></span></span>
            </label>
          </div>

          <!-- Notification 3 -->
          <div class="notification-pref-card">
            <div class="pref-leading">
              <div class="pref-icon-box bg-rose-50 text-rose-600">
                <AppIcon name="alert-triangle" :size="18" />
              </div>
              <div>
                <h4 class="pref-title">Peringatan Kritis Infrastruktur Server</h4>
                <p class="pref-desc">Kirim alert prioritas tinggi saat utilisasi server tinggi, database lag, atau error fatal terdeteksi.</p>
              </div>
            </div>
            <label class="modern-switch">
              <input
                type="checkbox"
                v-model="platformStore.superadmin.emailNotifications.serverAlerts"
              />
              <span class="switch-track"><span class="switch-thumb"></span></span>
            </label>
          </div>
        </div>
      </BaseCard>

      <!-- Automated Database Backup Card -->
      <BaseCard>
        <div class="pane-header mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <AppIcon name="boxes" :size="18" />
            </div>
            <div>
              <h3 class="pane-title">Cadangan Basis Data Otomatis (Auto-Backup)</h3>
              <p class="pane-subtitle">Snapshot harian seluruh basis data tenant dienkripsi AES-256 dan disimpan aman di Cloud Storage.</p>
            </div>
          </div>
        </div>

        <div class="backup-action-card">
          <div class="backup-info">
            <div class="flex items-center gap-2 mb-1.5 flex-wrap">
              <span class="backup-schedule-pill">
                <AppIcon name="clock" :size="12" />
                Jadwal Otomatis: Setiap 02:00 WIB
              </span>
              <span class="backup-status-tag">
                <AppIcon name="check-circle" :size="12" />
                Status Snapshot: Siap
              </span>
            </div>
            <p class="text-xs text-slate-500">
              Snapshot terakhir berhasil dibuat secara otomatis pada hari ini pukul 02:00:15 WIB (Ukuran berkas: 14.8 MB terkompresi).
            </p>
          </div>

          <BaseButton variant="secondary" size="md" @click="triggerManualBackup">
            <template #icon><AppIcon name="download" :size="16" /></template>
            Backup Sekarang
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- MODAL 1: UBAH DATA PROFIL CEPAT -->
    <BaseModal
      v-model="showEditModal"
      title="Ubah Data Profil Superadmin"
      size="md"
    >
      <form @submit.prevent="submitEditModal" class="space-y-4">
        <BaseInput
          v-model="editModalForm.name"
          label="Nama Lengkap"
          placeholder="Abdulloh Najib"
          :required="true"
        />

        <BaseInput
          v-model="editModalForm.email"
          label="Email Superadmin"
          type="email"
          placeholder="admin@abdipos.com"
          :required="true"
        />

        <BaseInput
          v-model="editModalForm.phone"
          label="Nomor WhatsApp"
          placeholder="0812-3456-7890"
          :required="true"
        />

        <BaseInput
          v-model="editModalForm.title"
          label="Jabatan / Peran"
          placeholder="Platform Architect & CEO"
          :required="true"
        />

        <BaseInput
          v-model="editModalForm.location"
          label="Lokasi / Kota"
          placeholder="Tulungagung, Jawa Timur, ID"
          :required="true"
        />

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <BaseButton variant="secondary" size="sm" @click="showEditModal = false">
            Batal
          </BaseButton>
          <BaseButton variant="primary" size="sm" type="submit">
            Simpan Perubahan
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- MODAL 2: GANTI PASSWORD SUPERADMIN -->
    <BaseModal
      v-model="showPasswordModal"
      title="Ganti Kata Sandi Superadmin"
      size="md"
    >
      <form @submit.prevent="submitPasswordModal" class="space-y-4">
        <BaseInput
          v-model="passwordForm.oldPassword"
          label="Kata Sandi Lama"
          type="password"
          placeholder="Masukkan password saat ini"
          :required="true"
        />

        <BaseInput
          v-model="passwordForm.newPassword"
          label="Kata Sandi Baru"
          type="password"
          placeholder="Minimal 8 karakter kombinasi huruf & angka"
          :required="true"
        />

        <BaseInput
          v-model="passwordForm.confirmPassword"
          label="Konfirmasi Kata Sandi Baru"
          type="password"
          placeholder="Ulangi kata sandi baru"
          :required="true"
        />

        <div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
          <AppIcon name="alert-triangle" :size="14" class="inline mr-1" />
          Mengganti kata sandi superadmin akan mencatat entri keamanan baru pada Audit Log platform.
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <BaseButton variant="secondary" size="sm" @click="showPasswordModal = false">
            Batal
          </BaseButton>
          <BaseButton variant="primary" size="sm" type="submit" :loading="isSavingPassword">
            Perbarui Kata Sandi
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import BaseCard from '@/shared/components/ui/BaseCard.vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import BaseBadge from '@/shared/components/ui/BaseBadge.vue'
import BaseInput from '@/shared/components/ui/BaseInput.vue'
import BaseModal from '@/shared/components/ui/BaseModal.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import { usePlatformStore } from '../stores/platformStore'
import { useToast } from '@/shared/composables/useToast'

const platformStore = usePlatformStore()
const toast = useToast()

const activeTab = ref('profile')
const isSavingProfile = ref(false)
const isSavingPassword = ref(false)
const showEditModal = ref(false)
const showPasswordModal = ref(false)

const formatNumber = (num) => new Intl.NumberFormat('id-ID').format(Number(num) || 0)

const profileForm = reactive({
  name: platformStore.superadmin.name,
  email: platformStore.superadmin.email,
  phone: platformStore.superadmin.phone,
  title: platformStore.superadmin.title,
  location: platformStore.superadmin.location,
  address: platformStore.superadmin.address
})

const editModalForm = reactive({ ...profileForm })

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

function saveProfileForm() {
  isSavingProfile.value = true
  setTimeout(() => {
    platformStore.updateSuperadminProfile({ ...profileForm })
    isSavingProfile.value = false
  }, 600)
}

function openEditModal() {
  Object.assign(editModalForm, {
    name: platformStore.superadmin.name,
    email: platformStore.superadmin.email,
    phone: platformStore.superadmin.phone,
    title: platformStore.superadmin.title,
    location: platformStore.superadmin.location,
    address: platformStore.superadmin.address
  })
  showEditModal.value = true
}

function submitEditModal() {
  platformStore.updateSuperadminProfile({ ...editModalForm })
  Object.assign(profileForm, editModalForm)
  showEditModal.value = false
}

function openPasswordModal() {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  showPasswordModal.value = true
}

function submitPasswordModal() {
  if (passwordForm.newPassword.length < 6) {
    toast.error('Kata sandi baru minimal 6 karakter!')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    toast.error('Konfirmasi kata sandi baru tidak cocok!')
    return
  }

  isSavingPassword.value = true
  setTimeout(() => {
    platformStore.updateSuperadminPassword(passwordForm.oldPassword, passwordForm.newPassword)
    isSavingPassword.value = false
    showPasswordModal.value = false
  }, 800)
}

function handle2faToggle() {
  toast.info(
    platformStore.superadmin.twoFactorEnabled
      ? 'Autentikasi dua faktor (2FA) diaktifkan.'
      : 'Autentikasi dua faktor dinonaktifkan.',
    'Keamanan 2FA'
  )
}

function handleTimeoutChange() {
  toast.success(`Batas waktu sesi berhasil diatur ke ${platformStore.superadmin.sessionTimeout}`)
}

function handleMaintenanceToggle() {
  if (platformStore.superadmin.maintenanceMode) {
    toast.warning('Mode Pemeliharaan aktif. Portal tenant saat ini ditutup untuk umum!')
  } else {
    toast.success('Mode Pemeliharaan dimatikan. Semua portal tenant kembali normal.')
  }
}

function revokeOtherSessions() {
  platformStore.superadmin.activeSessions = platformStore.superadmin.activeSessions.filter(s => s.current)
  toast.success('Seluruh sesi login Superadmin pada perangkat lain telah diputuskan!')
}

function terminateSession(sessionId) {
  platformStore.superadmin.activeSessions = platformStore.superadmin.activeSessions.filter(s => s.id !== sessionId)
  toast.info('Sesi perangkat berhasil diputuskan.')
}

function triggerManualBackup() {
  toast.info('Memulai snapshot database platform SaaS...')
  setTimeout(() => {
    toast.success('Database backup berhasil dibuat dan tersimpan aman di Cloud Storage!')
  }, 1200)
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
}

.page-subtitle {
  font-size: 0.875rem;
  color: #64748b;
  margin-top: 0.25rem;
}

.header-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.875rem;
  background: #ffffff;
  color: #475569;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.15s ease;
}

.header-link-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

/* Hero Card */
.profile-hero-card {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: #ffffff;
  border: 1px solid var(--border-app);
}

.hero-cover-pattern {
  height: 120px;
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%);
  position: relative;
}

.hero-cover-pattern::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 1px);
  background-size: 16px 16px;
  opacity: 0.5;
}

.hero-body {
  position: relative;
  padding: 0 28px 24px 28px;
  display: flex;
  align-items: flex-end;
  gap: 24px;
  flex-wrap: wrap;
}

.profile-avatar-container {
  position: relative;
  width: 100px;
  height: 100px;
  margin-top: -50px;
  flex-shrink: 0;
}

.hero-avatar-img {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 4px solid #ffffff;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.avatar-camera-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: #4338ca;
  color: #ffffff;
  border: 2px solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
}

.avatar-camera-btn:hover {
  background: #3730a3;
  transform: scale(1.08);
}

.hero-user-details {
  flex: 1;
  min-width: 280px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 10px;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 4px;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.user-display-name {
  font-size: 1.5rem;
  font-weight: 800;
  color: #0f172a;
}

.user-title-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #475569;
  margin-top: 0.25rem;
}

.dot-separator {
  color: #cbd5e1;
}

.user-chips-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 0.75rem;
  flex-wrap: wrap;
}

.chip-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: #64748b;
  background: #f8fafc;
  padding: 0.25rem 0.65rem;
  border-radius: 9999px;
  border: 1px solid #e2e8f0;
}

/* Tabs Bar */
.tabs-nav-bar {
  display: flex;
  gap: 0.5rem;
  padding: 0.375rem;
  border-radius: var(--radius-lg);
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  background: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.15s ease;
}

.tab-btn:hover {
  color: #0f172a;
}

.tab-btn.active {
  background: #ffffff;
  color: #4338ca;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.tab-pane {
  padding: 1.5rem;
  border-radius: var(--radius-xl);
}

.pane-header {
  margin-bottom: 1.25rem;
}

.pane-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}

.pane-subtitle {
  font-size: 0.8125rem;
  color: #64748b;
  margin-top: 0.25rem;
}

/* Switch toggle */
.switch-toggle {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.switch-toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: #cbd5e1;
  transition: .3s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .3s;
}

input:checked + .slider {
  background-color: #4338ca;
}

input:checked + .slider:before {
  transform: translateX(20px);
}

.slider.round {
  border-radius: 24px;
}

.slider.round:before {
  border-radius: 50%;
}

.session-icon-box {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

/* Redesigned Tab 2 & Tab 3 Styles */
.pane-header-with-action {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.setting-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.setting-item-leading {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
  min-width: 260px;
}

.setting-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.setting-item-text {
  flex: 1;
}

.setting-item-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: #0f172a;
}

.setting-item-desc {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 0.15rem;
  line-height: 1.4;
}

.setting-item-action {
  flex-shrink: 0;
}

/* Custom Modern Select (Styled select for session timeout) */
.select-field-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 10px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.select-field-box:hover {
  border-color: #818cf8;
}

.select-field-box:focus-within {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
}

.select-lead-icon {
  color: #64748b;
  pointer-events: none;
  flex-shrink: 0;
}

.select-trail-icon {
  color: #94a3b8;
  pointer-events: none;
  flex-shrink: 0;
  margin-left: 4px;
}

.custom-modern-select {
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  border: none;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #1e293b;
  padding: 7px 8px;
  cursor: pointer;
  outline: none;
}

/* Modern Smooth Switch Toggle */
.modern-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 26px;
  cursor: pointer;
}

.modern-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.switch-track {
  position: absolute;
  inset: 0;
  background-color: #cbd5e1;
  border-radius: 9999px;
  transition: all 0.25s ease;
}

.switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  background-color: #ffffff;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.modern-switch input:checked + .switch-track {
  background-color: #4338ca;
}

.modern-switch input:checked + .switch-track .switch-thumb {
  transform: translateX(22px);
}

/* Sessions Stack */
.sessions-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.session-card-box {
  border-radius: var(--radius-lg);
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  transition: all 0.2s ease;
}

.session-card-box:hover {
  border-color: #cbd5e1;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
}

.session-card-current {
  border-color: #818cf8;
  background: linear-gradient(to right, #f5f3ff, #ffffff);
  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.08);
}

.session-main-wrap {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  flex: 1;
  min-width: 240px;
}

.session-device-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.session-device-icon.icon-current {
  background: #ede9fe;
  color: #4f46e5;
}

.session-device-icon.icon-other {
  background: #f1f5f9;
  color: #64748b;
}

.session-device-name {
  font-size: 0.875rem;
  font-weight: 700;
  color: #0f172a;
}

.session-other-badge {
  font-size: 0.6875rem;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  border: 1px solid #e2e8f0;
}

.session-meta-tags {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
  flex-wrap: wrap;
}

.session-meta-tags .meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #64748b;
}

.session-meta-tags .meta-separator {
  color: #cbd5e1;
  font-size: 0.75rem;
}

.terminate-session-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.375rem 0.75rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #e11d48;
  background: #fff1f2;
  border: 1px solid #ffe4e6;
  cursor: pointer;
  transition: all 0.15s ease;
}

.terminate-session-btn:hover {
  background: #ffe4e6;
  color: #be123c;
}

.btn-danger-outline {
  border-color: #fca5a5 !important;
  color: #e11d48 !important;
}

.btn-danger-outline:hover {
  background: #fff1f2 !important;
}

/* Tab 3 Notification Prefs */
.notification-pref-card {
  border-radius: var(--radius-lg);
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  transition: all 0.15s ease;
}

.notification-pref-card:hover {
  border-color: #cbd5e1;
  background: #fafafa;
}

.pref-leading {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.pref-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pref-title {
  font-size: 0.875rem;
  font-weight: 700;
  color: #0f172a;
}

.pref-desc {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 0.15rem;
}

/* Backup Card */
.backup-action-card {
  border-radius: var(--radius-lg);
  border: 1px solid #a7f3d0;
  background: linear-gradient(to right, #ecfdf5, #ffffff);
  padding: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.backup-schedule-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  background: #d1fae5;
  color: #065f46;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
}

.backup-status-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  background: #ffffff;
  border: 1px solid #6ee7b7;
  color: #047857;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}
</style>
