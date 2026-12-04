<template>
  <RouterView />
  <ModeTransitionOverlay />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import ModeTransitionOverlay from './shared/components/layout/ModeTransitionOverlay.vue'
import { useAuthStore } from './shared/stores/authStore'
import { useToast } from './shared/composables/useToast'
import apiClient from './shared/services/apiClient'

const authStore = useAuthStore()
const toast = useToast()
const router = useRouter()

const handleUnauthorized = () => {
  authStore.clearSession()
  toast.info('Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.', 'Sesi Berakhir')
  if (router.currentRoute.value.name !== 'login') {
    router.replace({ name: 'login' })
  }
}

const handleForbidden = (event) => {
  const detail = event?.detail || {}
  toast.warning(
    detail.message || 'Anda tidak memiliki hak akses untuk menu atau tindakan ini.',
    detail.title || 'Akses Dibatasi'
  )
}

const handleStorageSync = async (event) => {
  if (event.key !== apiClient.tokenKey) return

  if (!event.newValue) {
    authStore.clearSession()
    if (router.currentRoute.value.meta?.requiresAuth && router.currentRoute.value.name !== 'login') {
      router.replace({ name: 'login' })
    }
  } else if (event.newValue && !authStore.user) {
    await authStore.initAuth(true)
  }
}

onMounted(async () => {
  window.addEventListener('abdi:unauthorized', handleUnauthorized)
  window.addEventListener('abdi:forbidden', handleForbidden)
  window.addEventListener('storage', handleStorageSync)
  await authStore.initAuth()
})

onUnmounted(() => {
  window.removeEventListener('abdi:unauthorized', handleUnauthorized)
  window.removeEventListener('abdi:forbidden', handleForbidden)
  window.removeEventListener('storage', handleStorageSync)
})
</script>

<style>
/* Root styling is managed by design-system.css */
</style>
