<template>
  <div class="admin-shell">
    <!-- ── Sidebar ──────────────────────────────────────────────────────── -->
    <aside class="admin-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-logo">
        <span class="logo-icon">🏍️</span>
        <Transition name="fade">
          <span v-if="!sidebarCollapsed" class="logo-text">Moto<strong>Kati</strong> Admin</span>
        </Transition>
      </div>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :title="item.label"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <Transition name="fade">
            <span v-if="!sidebarCollapsed" class="nav-label">{{ item.label }}</span>
          </Transition>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <RouterLink to="/" class="nav-item" title="Ver tienda">
          <span class="nav-icon">🏪</span>
          <Transition name="fade">
            <span v-if="!sidebarCollapsed" class="nav-label">Ver tienda</span>
          </Transition>
        </RouterLink>
        <button class="nav-item collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed" :title="sidebarCollapsed ? 'Expandir' : 'Colapsar'">
          <span class="nav-icon">{{ sidebarCollapsed ? '→' : '←' }}</span>
          <Transition name="fade">
            <span v-if="!sidebarCollapsed" class="nav-label">Colapsar</span>
          </Transition>
        </button>
        <button class="nav-item" @click="cerrarSesion" title="Cerrar sesión">
          <span class="nav-icon" style="color:#ef4444;">🚪</span>
          <Transition name="fade">
            <span v-if="!sidebarCollapsed" class="nav-label" style="color:#ef4444;">Salir</span>
          </Transition>
        </button>
      </div>
    </aside>

    <!-- ── Contenido principal ──────────────────────────────────────────── -->
    <div class="admin-content" :class="{ expanded: sidebarCollapsed }">
      <!-- Topbar admin -->
      <header class="admin-topbar">
        <div class="topbar-left">
          <button class="mobile-menu-btn" @click="sidebarMobileOpen = !sidebarMobileOpen">☰</button>
          <h2 class="topbar-title">{{ currentTitle }}</h2>
        </div>
        <div class="topbar-right">
          <span class="admin-badge">Admin: {{ authStore.user?.nombre || 'Usuario' }}</span>
        </div>
      </header>

      <!-- Vista hija -->
      <div class="admin-view">
        <RouterView />
      </div>
    </div>

    <!-- Overlay mobile -->
    <div v-if="sidebarMobileOpen" class="sidebar-overlay" @click="sidebarMobileOpen = false" />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const sidebarCollapsed = ref(false)
const sidebarMobileOpen = ref(false)
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const navItems = computed(() => {
  const items = [
    { to: '/admin', icon: '📊', label: 'Dashboard' },
    { to: '/admin/inventario', icon: '🏍️', label: 'Inventario' },
    { to: '/admin/cotizaciones', icon: '📋', label: 'Cotizaciones' },
  ]
  if (authStore.isSuperadmin) {
    items.push({ to: '/admin/usuarios', icon: '👥', label: 'Personal' })
  }
  return items
})

const routeTitles = {
  'admin-dashboard': 'Dashboard',
  'admin-inventario': 'Inventario de Motos',
  'admin-cotizaciones': 'Gestión de Cotizaciones',
  'admin-usuarios': 'Personal y Roles',
}
const currentTitle = computed(() => routeTitles[route.name] || 'Administración')

function cerrarSesion() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.admin-shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg-primary);
}

/* ── Sidebar ─────────────────────────────────────────────────────────────── */
.admin-sidebar {
  width: var(--sidebar-width);
  min-height: 100vh;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  transition: width 0.3s cubic-bezier(0.4,0,0.2,1);
  position: fixed; top: 0; left: 0; bottom: 0;
  z-index: 200;
  overflow: hidden;
}
.admin-sidebar.collapsed { width: 68px; }

.sidebar-logo {
  display: flex; align-items: center; gap: 10px;
  padding: 20px 16px;
  border-bottom: 1px solid var(--border);
  min-height: 70px;
  white-space: nowrap;
  overflow: hidden;
}
.logo-icon { font-size: 1.6rem; flex-shrink: 0; }
.logo-text { font-family: var(--font-display); font-size: 0.9rem; color: var(--text-secondary); }
.logo-text strong { color: var(--accent-blue-light); }

.sidebar-nav { flex: 1; padding: 12px 8px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }

.nav-item {
  display: flex; align-items: center; gap: 12px;
  padding: 11px 10px;
  border-radius: var(--radius);
  color: var(--text-secondary);
  text-decoration: none;
  transition: var(--transition);
  cursor: pointer;
  border: none; background: none;
  width: 100%; text-align: left;
  font-family: var(--font-primary);
  font-size: 0.88rem;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
}
.nav-item:hover { background: var(--bg-card-hover); color: var(--text-primary); }
.nav-item.router-link-active {
  background: rgba(59,130,246,0.12);
  color: var(--accent-blue-light);
  border: 1px solid var(--border-blue);
}
.nav-icon { font-size: 1.1rem; flex-shrink: 0; width: 22px; text-align: center; }
.nav-label { flex: 1; }

.sidebar-footer {
  padding: 8px;
  border-top: 1px solid var(--border);
  display: flex; flex-direction: column; gap: 4px;
}
.collapse-btn { color: var(--text-muted); }
.collapse-btn:hover { color: var(--text-primary); }

/* ── Contenido ───────────────────────────────────────────────────────────── */
.admin-content {
  flex: 1; min-width: 0;
  margin-left: var(--sidebar-width);
  transition: margin-left 0.3s cubic-bezier(0.4,0,0.2,1);
  display: flex; flex-direction: column;
}
.admin-content.expanded { margin-left: 68px; }

/* Topbar */
.admin-topbar {
  height: 64px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 28px;
  position: sticky; top: 0; z-index: 100;
}
.topbar-left { display: flex; align-items: center; gap: 14px; }
.topbar-title { font-size: 1rem; font-weight: 700; color: var(--text-primary); }
.mobile-menu-btn { display: none; background: none; border: none; color: var(--text-secondary); font-size: 1.3rem; cursor: pointer; }
.admin-badge {
  padding: 4px 12px; border-radius: var(--radius-full);
  background: var(--info-bg); border: 1px solid var(--border-blue);
  color: var(--accent-blue-light); font-size: 0.75rem; font-weight: 600;
}

.admin-view { flex: 1; padding: 28px; }

/* Overlay mobile */
.sidebar-overlay {
  position: fixed; inset: 0; z-index: 199;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(4px);
}

@media (max-width: 768px) {
  .admin-sidebar {
    transform: translateX(-100%);
    width: 260px !important;
  }
  /* Solo mostrar si está explícitamente abierta */
  .admin-sidebar[style*="transform: translateX(0)"] {
    transform: translateX(0) !important;
  }
  .admin-content { margin-left: 0 !important; }
  .mobile-menu-btn { display: flex; }
  .admin-view { padding: 16px; }

  /* Estilos globales para tablas responsivas en modo tarjeta */
  ::v-deep(table) {
    display: block;
    width: 100%;
  }
  ::v-deep(thead) {
    display: none;
  }
  ::v-deep(tbody) {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  ::v-deep(tr) {
    display: flex;
    flex-direction: column;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px;
  }
  ::v-deep(td) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border);
    padding: 8px 0;
  }
  ::v-deep(td:last-child) {
    border-bottom: none;
  }
  ::v-deep(td::before) {
    content: attr(data-label);
    font-weight: 600;
    font-size: 0.8rem;
    color: var(--text-muted);
  }
}
</style>
