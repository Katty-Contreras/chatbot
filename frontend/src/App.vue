<template>
  <div>
    <Navbar v-if="showPublicLayout" />
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
    <WhatsAppButton v-if="showPublicLayout" />
    <ChatBot v-if="showPublicLayout" />
    <Toast />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import WhatsAppButton from '@/components/WhatsAppButton.vue'
import ChatBot from '@/components/ChatBot.vue'
import Toast from '@/components/Toast.vue'

const route = useRoute()
const showPublicLayout = computed(() => {
  if (!route.path) return true
  const path = route.path.toLowerCase()
  return !path.startsWith('/login') && !path.startsWith('/admin')
})
</script>
