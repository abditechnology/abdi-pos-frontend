<template>
  <div class="settings-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-text-wrap">
        <h1 class="page-title">Pengaturan Bisnis Tenant</h1>
        <p class="page-subtitle">
          Konfigurasi identitas brand, tarif pajak PPN default, dan format cetak struk kasir termal.
        </p>
      </div>

      <div class="header-actions">
        <BaseButton
          variant="primary"
          size="md"
          :loading="isSaving"
          :disabled="isInitialLoading"
          @click="saveSettings"
        >
          <AppIcon name="check" :size="16" />
          Simpan Seluruh Pengaturan
        </BaseButton>
      </div>
    </div>

    <div v-if="isInitialLoading" class="settings-grid-layout">
      <BaseCard class="settings-card">
        <SkeletonLoader height="28px" width="45%" class="mb-4" />
        <SkeletonLoader height="44px" class="mb-4" />
        <SkeletonLoader height="44px" class="mb-4" />
        <SkeletonLoader height="96px" />
      </BaseCard>
      <BaseCard class="settings-card">
        <SkeletonLoader height="28px" width="55%" class="mb-4" />
        <SkeletonLoader height="44px" class="mb-4" />
        <SkeletonLoader height="44px" class="mb-4" />
        <SkeletonLoader height="44px" />
      </BaseCard>
    </div>

    <form v-else class="settings-grid-layout" @submit.prevent="saveSettings">
      <!-- Col 1: Store Brand & Identity -->
      <BaseCard class="settings-card card-primary-col">
        <div class="card-section-header">
          <h3 class="card-section-title">Profil Bisnis &amp; Brand</h3>
          <p class="card-section-desc">Identitas toko yang ditampilkan pada struk belanja dan katalog online</p>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="brand-name" class="form-label required">Nama Brand / Usaha</label>
            <input
              id="brand-name"
              v-model="form.brandName"
              type="text"
              class="form-input"
              placeholder="Contoh: Abdi Martabak & Terang Bulan"
              required
            />
          </div>

          <div class="form-group">
            <label for="brand-tagline" class="form-label">Slogan / Tagline</label>
            <input
              id="brand-tagline"
              v-model="form.tagline"
              type="text"
              class="form-input"
              placeholder="Contoh: Martabak Legendaris Rasa Kekinian"
            />
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label for="business-email" class="form-label required">Email Kontak Resmi</label>
            <input
              id="business-email"
              v-model="form.businessEmail"
              type="email"
              class="form-input"
              placeholder="halo@bisnisanda.com"
              required
            />
          </div>

          <div class="form-group">
            <label for="business-phone" class="form-label required">No. WhatsApp Customer Care</label>
            <input
              id="business-phone"
              v-model="form.businessPhone"
              type="tel"
              class="form-input"
              placeholder="0812-3456-7890"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label for="hq-address" class="form-label">Alamat Kantor Pusat / Manajemen</label>
          <textarea
            id="hq-address"
            v-model="form.headquartersAddress"
            rows="3"
            class="form-textarea"
            placeholder="Jalan, Nomor Bangunan, Kota, Kode Pos..."
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Upload Foto Brand</label>
          <div class="logo-upload-box">
            <div class="logo-preview-frame">
              <img
                v-if="logoPreviewUrl"
                :src="logoPreviewUrl"
                alt="Preview Foto Brand"
                class="logo-preview-img"
              />
              <div v-else class="logo-placeholder">
                <AppIcon name="store" :size="28" />
              </div>
            </div>

            <div class="logo-upload-controls">
              <input
                ref="logoInputRef"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                class="visually-hidden"
                @change="handleLogoSelected"
              />

              <div class="logo-upload-actions">
                <BaseButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  @click="triggerLogoPicker"
                >
                  <AppIcon name="camera" :size="15" />
                  {{ logoPreviewUrl ? 'Ganti Foto Brand' : 'Upload Foto Brand' }}
                </BaseButton>

                <BaseButton
                  v-if="logoPreviewUrl"
                  type="button"
                  variant="ghost"
                  size="sm"
                  @click="removeSelectedLogo"
                >
                  <AppIcon name="trash" :size="14" />
                  Hapus Foto
                </BaseButton>
              </div>

              <span v-if="selectedFileName" class="selected-file-name">
                File terpilih: {{ selectedFileName }}
              </span>
              <span class="form-hint">
                Format PNG, JPG, atau WEBP (maks. 2 MB). Disarankan rasio 1:1 ukuran 200x200 px.
              </span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Col 2: POS Receipt & Tax Configuration -->
      <BaseCard class="settings-card">
        <div class="card-section-header">
          <h3 class="card-section-title">Pajak &amp; Struk Kasir</h3>
          <p class="card-section-desc">Aturan kalkulasi pajak dan format struk thermal</p>
        </div>

        <div class="form-group">
          <label for="tax-rate" class="form-label">Tarif Pajak PPN (%)</label>
          <div class="input-unit-wrap">
            <input
              id="tax-rate"
              v-model.number="form.taxRate"
              type="number"
              min="0"
              max="30"
              step="0.1"
              class="form-input font-bold"
            />
            <span class="unit-suffix">%</span>
          </div>
          <span class="form-hint">Standar tarif PPN restoran di Indonesia adalah 11%.</span>
        </div>

        <div class="form-group">
          <label for="service-charge" class="form-label">Biaya Layanan Resto (Service %)</label>
          <div class="input-unit-wrap">
            <input
              id="service-charge"
              v-model.number="form.serviceChargeRate"
              type="number"
              min="0"
              max="20"
              step="0.1"
              class="form-input font-bold"
            />
            <span class="unit-suffix">%</span>
          </div>
          <span class="form-hint">Isi 0% bila gerai Anda tidak menerapkan service charge.</span>
        </div>

        <div class="form-group">
          <div class="label-with-help">
            <label for="invoice-format" class="form-label">Format Nomor Struk Invoice</label>
            <button
              type="button"
              class="format-help-btn"
              aria-label="Lihat panduan format nomor struk invoice"
              title="Panduan format penulisan invoice"
              @click="isFormatGuideOpen = true"
            >
              !
            </button>
          </div>
          <input
            id="invoice-format"
            v-model="form.invoiceFormat"
            type="text"
            class="form-input font-mono uppercase font-bold text-blue-700"
            placeholder="INV-[YYYYMMDD]-[SEQ]"
          />
          <div class="invoice-preview-row">
            <span class="preview-label">Pratinjau:</span>
            <code class="preview-code">{{ invoicePreview }}</code>
          </div>
          <span class="form-hint">
            Klik ikon <strong>(!)</strong> di atas untuk melihat daftar kode format seperti <code>[SEQ]</code>, <code>[YYYYMMDD]</code>, dan <code>[OUTLET]</code>.
          </span>
        </div>

        <div class="form-group">
          <label for="receipt-footer" class="form-label">Pesan Footer Struk Kasir</label>
          <textarea
            id="receipt-footer"
            v-model="form.receiptFooterText"
            rows="3"
            class="form-textarea text-xs font-mono"
            placeholder="Pesan penutup struk..."
          ></textarea>
          <span class="form-hint">Tercetak di bagian paling bawah kertas struk thermal 58mm/80mm.</span>
        </div>
      </BaseCard>
    </form>

    <!-- Invoice Format Guide Modal -->
    <BaseModal
      v-model="isFormatGuideOpen"
      title="Panduan Format Nomor Struk Invoice"
      subtitle="Gunakan kode variabel di bawah ini untuk membentuk nomor invoice transaksi kasir secara otomatis."
      size="lg"
    >
      <div class="format-guide-body">
        <div class="guide-preview-banner">
          <div>
            <span class="guide-preview-caption">Pratinjau Format Saat Ini</span>
            <div class="guide-preview-value">{{ invoicePreview }}</div>
          </div>
          <code class="guide-format-raw">{{ form.invoiceFormat || 'INV-[YYYYMMDD]-[SEQ]' }}</code>
        </div>

        <div class="guide-presets">
          <span class="guide-section-label">Contoh Template Siap Pakai (Klik untuk terapkan):</span>
          <div class="preset-chips">
            <button
              v-for="preset in INVOICE_FORMAT_PRESETS"
              :key="preset.format"
              type="button"
              class="preset-chip"
              @click="applyInvoicePreset(preset.format)"
            >
              <span class="preset-name">{{ preset.label }}</span>
              <code class="preset-code">{{ preset.format }}</code>
            </button>
          </div>
        </div>

        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr>
                <th>Kode Format</th>
                <th>Keterangan</th>
                <th>Contoh Hasil</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in INVOICE_FORMAT_TOKENS" :key="item.token">
                <td>
                  <button
                    type="button"
                    class="token-insert-btn"
                    title="Klik untuk sisipkan ke format"
                    @click="appendToken(item.token)"
                  >
                    <code>{{ item.token }}</code>
                  </button>
                </td>
                <td>
                  <strong>{{ item.label }}</strong>
                  <div class="token-desc">{{ item.description }}</div>
                </td>
                <td><span class="token-example">{{ item.example }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="guide-note">
          Catatan: Jika format Anda tidak menyertakan kode urutan (<code>[SEQ]</code>, <code>[SEQ3]</code>, atau <code>[SEQ5]</code>), sistem akan otomatis menambahkan <code>-[SEQ]</code> di belakang agar nomor struk tidak duplikat.
        </p>
      </div>

      <template #footer>
        <BaseButton variant="primary" @click="isFormatGuideOpen = false">Mengerti</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import BaseCard from '@/shared/components/ui/BaseCard.vue'
import BaseButton from '@/shared/components/ui/BaseButton.vue'
import BaseModal from '@/shared/components/ui/BaseModal.vue'
import SkeletonLoader from '@/shared/components/ui/SkeletonLoader.vue'
import AppIcon from '@/shared/components/icons/AppIcon.vue'
import { useToast } from '@/shared/composables/useToast'
import { useOutletStore } from '@/shared/stores/outletStore'
import {
  useSettingsStore,
  DEFAULT_INVOICE_FORMAT,
  INVOICE_FORMAT_TOKENS,
  INVOICE_FORMAT_PRESETS,
  formatInvoicePreview
} from '@/modules/settings/stores/settingsStore'

const toast = useToast()
const settingsStore = useSettingsStore()
const outletStore = useOutletStore()

const isInitialLoading = ref(true)
const isSaving = ref(false)
const isFormatGuideOpen = ref(false)

const logoInputRef = ref(null)
const selectedLogoFile = ref(null)
const selectedFileName = ref('')
const localPreviewUrl = ref('')
const removeLogoFlag = ref(false)

const form = reactive({
  brandName: '',
  tagline: '',
  businessEmail: '',
  businessPhone: '',
  headquartersAddress: '',
  logoUrl: null,
  taxRate: 11,
  serviceChargeRate: 0,
  invoiceFormat: DEFAULT_INVOICE_FORMAT,
  receiptFooterText: ''
})

const syncFormFromStore = (data) => {
  form.brandName = data.brandName || ''
  form.tagline = data.tagline || ''
  form.businessEmail = data.businessEmail || ''
  form.businessPhone = data.businessPhone || ''
  form.headquartersAddress = data.headquartersAddress || ''
  form.logoUrl = data.logoUrl || null
  form.taxRate = Number(data.taxRate ?? 11)
  form.serviceChargeRate = Number(data.serviceChargeRate ?? 0)
  form.invoiceFormat = data.invoiceFormat || DEFAULT_INVOICE_FORMAT
  form.receiptFooterText = data.receiptFooterText || ''
}

const logoPreviewUrl = computed(() => {
  if (localPreviewUrl.value) return localPreviewUrl.value
  if (removeLogoFlag.value) return ''
  return form.logoUrl || ''
})

const invoicePreview = computed(() => {
  const outletCode = outletStore.currentOutlet?.code || 'OUT-SDR-01'
  return formatInvoicePreview(form.invoiceFormat, 1, outletCode)
})

const revokeLocalPreview = () => {
  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value)
    localPreviewUrl.value = ''
  }
}

const triggerLogoPicker = () => {
  logoInputRef.value?.click()
}

const handleLogoSelected = (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    toast.error('Format foto harus PNG, JPG, JPEG, atau WEBP.', 'Format Tidak Didukung')
    e.target.value = ''
    return
  }

  if (file.size > 2 * 1024 * 1024) {
    toast.error('Ukuran foto brand maksimal 2 MB.', 'Ukuran Terlalu Besar')
    e.target.value = ''
    return
  }

  revokeLocalPreview()
  selectedLogoFile.value = file
  selectedFileName.value = file.name
  removeLogoFlag.value = false
  localPreviewUrl.value = URL.createObjectURL(file)
}

const removeSelectedLogo = () => {
  revokeLocalPreview()
  selectedLogoFile.value = null
  selectedFileName.value = ''
  form.logoUrl = null
  removeLogoFlag.value = true
  if (logoInputRef.value) {
    logoInputRef.value.value = ''
  }
}

const applyInvoicePreset = (format) => {
  form.invoiceFormat = format
  toast.info(`Template "${format}" diterapkan.`, 'Format Dipilih')
}

const appendToken = (token) => {
  const current = (form.invoiceFormat || '').trim()
  form.invoiceFormat = current ? `${current}-${token}` : token
}

onMounted(async () => {
  isInitialLoading.value = true
  try {
    const data = await settingsStore.fetchSettings({ force: true })
    syncFormFromStore(data)
  } catch (err) {
    toast.error(err.message || 'Gagal memuat pengaturan bisnis dari server.', 'Gagal Memuat')
    syncFormFromStore(settingsStore.settings)
  } finally {
    isInitialLoading.value = false
  }
})

onUnmounted(() => {
  revokeLocalPreview()
})

async function saveSettings() {
  if (!form.brandName.trim()) {
    toast.error('Nama Brand / Usaha wajib diisi.', 'Validasi')
    return
  }
  if (!form.businessEmail.trim()) {
    toast.error('Email Kontak Resmi wajib diisi.', 'Validasi')
    return
  }
  if (!form.businessPhone.trim()) {
    toast.error('No. WhatsApp Customer Care wajib diisi.', 'Validasi')
    return
  }

  isSaving.value = true
  try {
    const payload = new FormData()
    payload.append('brand_name', form.brandName.trim())
    payload.append('tagline', form.tagline || '')
    payload.append('business_email', form.businessEmail.trim())
    payload.append('business_phone', form.businessPhone.trim())
    payload.append('headquarters_address', form.headquartersAddress || '')
    payload.append('tax_rate', String(Number(form.taxRate) || 0))
    payload.append('service_charge_rate', String(Number(form.serviceChargeRate) || 0))
    payload.append('invoice_format', (form.invoiceFormat || DEFAULT_INVOICE_FORMAT).trim().toUpperCase())
    payload.append('receipt_footer_text', form.receiptFooterText || '')

    if (selectedLogoFile.value) {
      payload.append('logo', selectedLogoFile.value)
    } else if (removeLogoFlag.value) {
      payload.append('remove_logo', '1')
    }

    const updated = await settingsStore.saveSettings(payload)
    revokeLocalPreview()
    selectedLogoFile.value = null
    selectedFileName.value = ''
    removeLogoFlag.value = false
    if (logoInputRef.value) {
      logoInputRef.value.value = ''
    }
    syncFormFromStore(updated)
    toast.success('Pengaturan bisnis tenant berhasil disimpan ke database!', 'Pengaturan Disimpan')
  } catch (err) {
    const msg = err.getFirstError ? err.getFirstError() : (err.message || 'Gagal menyimpan pengaturan bisnis.')
    toast.error(msg, 'Gagal Menyimpan')
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.header-text-wrap {
  flex: 1;
}

.page-title {
  font-size: 1.625rem;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.025em;
  color: #0f172a;
  margin: 0;
}

.page-subtitle {
  font-size: 0.925rem;
  line-height: 1.6;
  color: #64748b;
  margin-top: 0.5rem;
}

.header-actions {
  flex-shrink: 0;
}

.settings-grid-layout {
  display: grid;
  grid-template-columns: 1.8fr 1.2fr;
  gap: 1.75rem;
}

@media (max-width: 1024px) {
  .settings-grid-layout {
    grid-template-columns: 1fr;
  }
}

.settings-card {
  padding: 1.75rem 2rem;
}

.card-section-header {
  margin-bottom: 1.75rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-section-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}

.card-section-desc {
  font-size: 0.825rem;
  line-height: 1.5;
  color: #64748b;
  margin-top: 0.35rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

@media (max-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.4;
}

.form-label.required::after {
  content: ' *';
  color: #ef4444;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  line-height: 1.5;
  color: #0f172a;
  background-color: #ffffff;
  transition: all var(--duration-fast);
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
}

.form-hint {
  font-size: 0.775rem;
  line-height: 1.45;
  color: #64748b;
  margin-top: 0.15rem;
}

.input-unit-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.unit-suffix {
  position: absolute;
  right: 1rem;
  font-size: 0.875rem;
  font-weight: 700;
  color: #94a3b8;
  pointer-events: none;
}

/* Upload Foto Brand */
.visually-hidden {
  position: absolute;
  clip-path: inset(50%);
  overflow: hidden;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  white-space: nowrap;
}

.logo-upload-box {
  display: flex;
  align-items: center;
  gap: 1.15rem;
  padding: 1rem;
  border: 1px dashed #cbd5e1;
  border-radius: var(--radius-lg);
  background-color: #f8fafc;
}

.logo-preview-frame {
  width: 84px;
  height: 84px;
  border-radius: var(--radius-lg);
  border: 1px solid #e2e8f0;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.logo-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.logo-placeholder {
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-upload-controls {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  flex: 1;
  min-width: 0;
}

.logo-upload-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.selected-file-name {
  font-size: 0.775rem;
  font-weight: 600;
  color: var(--primary-700);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Invoice Format Help & Preview */
.label-with-help {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.format-help-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: var(--radius-full);
  background-color: var(--warning-100);
  color: var(--warning-600);
  border: 1px solid var(--warning-600);
  font-size: 0.775rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.format-help-btn:hover {
  background-color: var(--warning-600);
  color: #ffffff;
  border-color: var(--warning-600);
  transform: scale(1.06);
}

.format-help-btn:focus-visible {
  outline: 2px solid var(--primary-600);
  outline-offset: 2px;
}

.invoice-preview-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.5rem 0.75rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
}

.preview-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
}

.preview-code {
  font-size: 0.825rem;
  font-weight: 700;
  color: #1d4ed8;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

/* Format Guide Modal */
.format-guide-body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.guide-preview-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1.1rem;
  background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%);
  border: 1px solid #bfdbfe;
  border-radius: var(--radius-lg);
  flex-wrap: wrap;
}

.guide-preview-caption {
  font-size: 0.725rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #2563eb;
}

.guide-preview-value {
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  margin-top: 2px;
}

.guide-format-raw {
  font-size: 0.775rem;
  padding: 0.35rem 0.65rem;
  border-radius: var(--radius-md);
  background-color: #ffffff;
  border: 1px solid #dbeafe;
  color: #1e40af;
}

.guide-section-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 0.5rem;
}

.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.preset-chip {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 0.55rem 0.8rem;
  border-radius: var(--radius-md);
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.preset-chip:hover {
  border-color: var(--primary-400);
  background-color: var(--primary-50);
}

.preset-name {
  font-size: 0.75rem;
  font-weight: 700;
  color: #1e293b;
}

.preset-code {
  font-size: 0.725rem;
  color: #2563eb;
}

.guide-table-wrap {
  max-height: 280px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: var(--radius-md);
}

.guide-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.825rem;
}

.guide-table th {
  position: sticky;
  top: 0;
  background-color: #f8fafc;
  text-align: left;
  padding: 0.65rem 0.85rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}

.guide-table td {
  padding: 0.65rem 0.85rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: top;
}

.guide-table tr:last-child td {
  border-bottom: none;
}

.token-insert-btn {
  background-color: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  border-radius: var(--radius-sm);
  padding: 0.2rem 0.5rem;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.token-insert-btn:hover {
  background-color: #2563eb;
  color: #ffffff;
  border-color: #2563eb;
}

.token-desc {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 2px;
}

.token-example {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 700;
  color: #0f172a;
}

.guide-note {
  font-size: 0.775rem;
  color: #64748b;
  line-height: 1.5;
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: var(--radius-md);
  padding: 0.65rem 0.85rem;
}

@media (max-width: 640px) {
  .logo-upload-box {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
