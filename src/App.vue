<template>
  <RouterView />
  <ModeTransitionOverlay />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import ModeTransitionOverlay from './shared/components/layout/ModeTransitionOverlay.vue'
import { useAuthStore } from './shared/stores/authStore'

const authStore = useAuthStore()
const router = useRouter()

const handleUnauthorized = () => {
  authStore.clearSession()
  if (router.currentRoute.value.name !== 'login') {
    router.replace({ name: 'login' })
  }
}

onMounted(async () => {
  window.addEventListener('abdi:unauthorized', handleUnauthorized)
  await authStore.initAuth()
})

onUnmounted(() => {
  window.removeEventListener('abdi:unauthorized', handleUnauthorized)
})
</script>

<style>
/* Root styling is managed by design-system.css */
</style>
