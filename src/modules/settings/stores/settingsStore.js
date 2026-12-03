import { defineStore } from 'pinia'
import { ref } from 'vue'
import { settingsService } from '@/shared/services/settingsService'
import { useAuthStore } from '@/shared/stores/authStore'

export const DEFAULT_INVOICE_FORMAT = 'INV-[YYYYMMDD]-[SEQ]'

export const INVOICE_FORMAT_TOKENS = [
  {
    token: '[YYYYMMDD]',
    label: 'Tanggal Lengkap (Tahun-Bulan-Tanggal)',
    example: '20261203',
    description: 'Format 8 digit tanggal transaksi saat ini.'
  },
  {
    token: '[YYMMDD]',
    label: 'Tanggal Ringkas (2 Digit Tahun)',
    example: '261203',
    description: 'Format 6 digit tanggal transaksi yang lebih pendek.'
  },
  {
    token: '[YYYY]',
    label: 'Tahun (4 Digit)',
    example: '2026',
    description: 'Tahun transaksi dalam format 4 digit.'
  },
  {
    token: '[YY]',
    label: 'Tahun (2 Digit)',
    example: '26',
    description: 'Dua digit terakhir tahun transaksi.'
  },
  {
    token: '[MM]',
    label: 'Bulan (2 Digit)',
    example: '12',
    description: 'Angka bulan 01 sampai 12.'
  },
  {
    token: '[DD]',
    label: 'Tanggal / Hari (2 Digit)',
    example: '03',
    description: 'Angka tanggal 01 sampai 31.'
  },
  {
    token: '[OUTLET]',
    label: 'Kode Cabang / Outlet',
    example: 'OUT-SDR-01',
    description: 'Otomatis mengambil kode cabang tempat transaksi dibuat.'
  },
  {
    token: '[SEQ]',
    label: 'Nomor Urut Harian (4 Digit)',
    example: '0001',
    description: 'Nomor urut transaksi harian (0001, 0002, dst). Otomatis reset tiap hari.'
  },
  {
    token: '[SEQ3]',
    label: 'Nomor Urut Harian (3 Digit)',
    example: '001',
    description: 'Nomor urut transaksi harian 3 digit (001, 002, dst).'
  },
  {
    token: '[SEQ5]',
    label: 'Nomor Urut Harian (5 Digit)',
    example: '00001',
    description: 'Nomor urut transaksi harian 5 digit untuk gerai volume tinggi.'
  }
]

export const INVOICE_FORMAT_PRESETS = [
  { label: 'Standar Harian', format: 'INV-[YYYYMMDD]-[SEQ]' },
  { label: 'Per Cabang Ringkas', format: '[OUTLET]-[YYMMDD]-[SEQ]' },
  { label: 'Format Arsip Bulanan', format: 'POS/[YYYY]/[MM]/[SEQ3]' }
]

/**
 * Format a sample or fallback invoice number using the configured template.
 */
export function formatInvoicePreview(template, sequenceNumber = 1, outletCode = 'OUT-SDR-01') {
  const now = new Date()
  const yyyy = String(now.getFullYear())
  const yy = yyyy.slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const outlet = String(outletCode || 'POS').trim().toUpperCase()

  let raw = String(template || '').trim() || DEFAULT_INVOICE_FORMAT
  if (!/\[(SEQ|SEQ3|SEQ5)\]/i.test(raw)) {
    raw += '-[SEQ]'
  }

  const replacements = {
    '[YYYYMMDD]': `${yyyy}${mm}${dd}`,
    '[YYMMDD]': `${yy}${mm}${dd}`,
    '[YYYY]': yyyy,
    '[YY]': yy,
    '[MM]': mm,
    '[DD]': dd,
    '[OUTLET]': outlet,
    '[SEQ5]': String(sequenceNumber).padStart(5, '0'),
    '[SEQ3]': String(sequenceNumber).padStart(3, '0'),
    '[SEQ]': String(sequenceNumber).padStart(4, '0')
  }

  let result = raw
  for (const [token, val] of Object.entries(replacements)) {
    result = result.replace(new RegExp(token.replace(/[[\]]/g, '\\$&'), 'gi'), val)
  }
  return result.slice(0, 50)
}

export const useSettingsStore = defineStore('settings', () => {
  const authStore = useAuthStore()

  const isLoading = ref(false)
  const isLoaded = ref(false)

  const settings = ref({
    brandName: authStore.tenant?.name || 'Martabak & Terang Bulan Nusantara',
    tagline: '',
    businessEmail: '',
    businessPhone: '',
    headquartersAddress: '',
    logoUrl: null,
    taxRate: 11,
    serviceChargeRate: 0,
    invoiceFormat: DEFAULT_INVOICE_FORMAT,
    receiptFooterText: 'Terima kasih atas kunjungan Anda!\nSimpan struk ini sebagai bukti pembayaran yang sah.'
  })

  const applyPayload = (data = {}) => {
    settings.value = {
      brandName: data.brand_name ?? settings.value.brandName,
      tagline: data.tagline ?? '',
      businessEmail: data.business_email ?? '',
      businessPhone: data.business_phone ?? '',
      headquartersAddress: data.headquarters_address ?? '',
      logoUrl: data.logo_url ?? null,
      taxRate: Number(data.tax_rate ?? 11),
      serviceChargeRate: Number(data.service_charge_rate ?? 0),
      invoiceFormat: data.invoice_format || DEFAULT_INVOICE_FORMAT,
      receiptFooterText: data.receipt_footer_text ?? ''
    }

    if (authStore.tenant && settings.value.brandName) {
      authStore.tenant.name = settings.value.brandName
    }
    isLoaded.value = true
  }

  const fetchSettings = async ({ force = false } = {}) => {
    if (isLoaded.value && !force) return settings.value
    isLoading.value = true
    try {
      const res = await settingsService.getSettings()
      if (res?.data) {
        applyPayload(res.data)
      }
    } finally {
      isLoading.value = false
    }
    return settings.value
  }

  const saveSettings = async (formData) => {
    const res = await settingsService.updateSettings(formData)
    if (res?.data) {
      applyPayload(res.data)
    }
    return settings.value
  }

  return {
    settings,
    isLoading,
    isLoaded,
    fetchSettings,
    saveSettings
  }
})
