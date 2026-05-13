<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <div class="navbar-container">
      <!-- Logo -->
      <RouterLink to="/" class="navbar-logo">
        <span class="logo-icon">🏍️</span>
        <span class="logo-text">Moto<span class="logo-accent">Kati</span></span>
      </RouterLink>

      <!-- Menú escritorio -->
      <ul class="navbar-menu" :class="{ open: menuAbierto }">
        <li v-for="link in links" :key="link.to">
          <RouterLink :to="link.to" class="nav-link" @click="menuAbierto = false">
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>

      <!-- Acciones -->
      <div class="navbar-actions">
        <!-- Favoritos -->
        <RouterLink to="/favoritos" class="icon-btn" title="Favoritos">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span v-if="favoritosCount > 0" class="icon-badge">{{ favoritosCount }}</span>
        </RouterLink>

        <!-- Carrito cotización -->
        <RouterLink to="/cotizar" class="icon-btn" title="Cotización">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <span v-if="carritoCount > 0" class="icon-badge orange">{{ carritoCount }}</span>
        </RouterLink>

        <!-- Admin -->
        <RouterLink to="/admin" class="btn btn-sm btn-outline">
          Inicio de sesión
        </RouterLink>

        <!-- Hamburger mobile -->
        <button class="hamburger" @click="menuAbierto = !menuAbierto" :class="{ active: menuAbierto }">
          <span /><span /><span />
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useUiStore } from '@/stores/uiStore.js'
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'

const uiStore = useUiStore()
const cotStore = useCotizacionesStore()

const isScrolled = ref(false)
const menuAbierto = ref(false)

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/cotizar', label: 'Cotizar' },
]

const favoritosCount = computed(() => uiStore.favoritos.length)
const carritoCount = computed(() => cotStore.cantidadItemsCarrito)

function handleScroll() { isScrolled.value = window.scrollY > 20 }
onMounted(() => window.addEventListener('scroll', handleScroll))
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 1000;
  height: var(--navbar-height);
  background: transparent;
  transition: var(--transition-slow);
}
.navbar.scrolled {
  background: rgba(5, 5, 16, 0.9);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.navbar-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 32px;
}
.navbar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-primary);
  text-decoration: none;
  transition: var(--transition);
}
.navbar-logo:hover { opacity: 0.85; }
.logo-icon { font-size: 1.6rem; animation: float 3s ease-in-out infinite; }
.logo-accent { color: var(--accent-blue); }

.navbar-menu {
  display: flex;
  list-style: none;
  gap: 4px;
  flex: 1;
}
.nav-link {
  padding: 8px 16px;
  border-radius: var(--radius);
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: var(--transition);
  position: relative;
}
.nav-link:hover, .nav-link.router-link-active {
  color: var(--text-primary);
  background: var(--bg-card);
}
.nav-link.router-link-exact-active {
  color: var(--accent-blue-light);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.icon-btn {
  position: relative;
  width: 40px; height: 40px;
  display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius);
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  transition: var(--transition);
  cursor: pointer;
}
.icon-btn:hover { color: var(--text-primary); background: var(--bg-card-hover); border-color: var(--border-blue); }
.icon-badge {
  position: absolute;
  top: -4px; right: -4px;
  background: var(--accent-blue);
  color: #fff;
  border-radius: 50%;
  width: 18px; height: 18px;
  font-size: 0.65rem;
  font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}
.icon-badge.orange { background: var(--accent-orange); }

.hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
}
.hamburger span {
  display: block;
  width: 22px; height: 2px;
  background: var(--text-primary);
  border-radius: 2px;
  transition: var(--transition);
}
.hamburger.active span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger.active span:nth-child(2) { opacity: 0; }
.hamburger.active span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

@media (max-width: 768px) {
  .hamburger { display: flex; }
  .navbar-menu {
    position: fixed;
    top: var(--navbar-height);
    left: 0; right: 0;
    background: rgba(5,5,16,0.98);
    backdrop-filter: blur(20px);
    flex-direction: column;
    padding: 20px;
    border-bottom: 1px solid var(--border);
    transform: translateY(-110%);
    transition: transform 0.35s cubic-bezier(0.4,0,0.2,1);
  }
  .navbar-menu.open { transform: translateY(0); }
  .nav-link { display: block; padding: 12px 16px; }
}
</style>
