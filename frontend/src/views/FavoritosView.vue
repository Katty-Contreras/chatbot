<template>
  <main class="favs-page">
    <div class="container">
      <div class="page-header">
        <h1>❤️ Mis Favoritos</h1>
        <p>Motos que has guardado para explorar después</p>
      </div>

      <div v-if="uiStore.favoritos.length === 0" class="empty-favs">
        <span>💔</span>
        <h3>No tienes favoritos aún</h3>
        <p>Explora el catálogo y guarda las motos que más te gusten</p>
        <RouterLink to="/catalogo" class="btn btn-primary">Ver catálogo</RouterLink>
      </div>

      <div v-else>
        <div class="favs-header">
          <p class="favs-count"><strong>{{ uiStore.favoritos.length }}</strong> motos guardadas</p>
          <button class="btn btn-ghost btn-sm" @click="limpiarTodos">🗑️ Limpiar todos</button>
        </div>
        <div class="motos-grid">
          <MotoCard v-for="moto in uiStore.favoritos" :key="moto._id" :moto="moto" />
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import MotoCard from '@/components/MotoCard.vue'
import { useUiStore } from '@/stores/uiStore.js'

const uiStore = useUiStore()

function limpiarTodos() {
  uiStore.favoritos.splice(0)
  localStorage.removeItem('mk_favoritos')
  uiStore.info('Favoritos eliminados')
}
</script>

<style scoped>
.favs-page { min-height: 100vh; padding: calc(var(--navbar-height) + 32px) 0 60px; }
.container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.page-header { margin-bottom: 32px; }
.page-header h1 { font-size: clamp(1.8rem, 4vw, 2.4rem); font-weight: 800; }
.page-header p { color: var(--text-secondary); margin-top: 6px; }

.favs-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
.favs-count { font-size: 0.9rem; color: var(--text-secondary); }
.favs-count strong { color: var(--text-primary); }

.empty-favs { text-align: center; padding: 80px 20px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.empty-favs span { font-size: 4rem; }
.empty-favs h3 { font-size: 1.4rem; font-weight: 700; }
.empty-favs p { color: var(--text-muted); }
</style>
