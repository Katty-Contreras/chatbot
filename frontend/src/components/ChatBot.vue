<template>
  <!-- El chatbot de Botpress inyectará su propia interfaz en el body -->
</template>

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  // Script principal de Botpress
  const script1 = document.createElement('script')
  script1.src = 'https://cdn.botpress.cloud/webchat/v3.6/inject.js'
  document.body.appendChild(script1)

  // Script de configuración del bot
  const script2 = document.createElement('script')
  script2.src = 'https://files.bpcontent.cloud/2026/04/13/01/20260413010219-98ZIXELB.js'
  script2.defer = true
  document.body.appendChild(script2)
})
</script>

<style scoped>
/* Botpress maneja su propia ventana y botón flotante. */
</style>
