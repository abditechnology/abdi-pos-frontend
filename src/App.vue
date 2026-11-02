<template>
  <RouterView />
  <ModeTransitionOverlay />
</template>

<script setup>
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import ModeTransitionOverlay from './shared/components/layout/ModeTransitionOverlay.vue'
import { useAuthStore } from './shared/stores/authStore'

const authStore = useAuthStore()

onMounted(async () => {
  await authStore.initAuth()
})
</script>

<style>
/* Root styling is managed by design-system.css */
</style>
