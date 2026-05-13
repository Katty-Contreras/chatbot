import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  },
  routes: [
    // ── Rutas públicas ──────────────────────────────────
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { title: 'MotoKati - Inicio' }
    },
    {
      path: '/catalogo',
      name: 'catalogo',
      component: () => import('@/views/CatalogoView.vue'),
      meta: { title: 'MotoKati - Catálogo' }
    },
    {
      path: '/moto/:id',
      name: 'detalle-moto',
      component: () => import('@/views/DetalleMotoView.vue'),
      meta: { title: 'MotoKati - Detalle' }
    },
    {
      path: '/cotizar',
      name: 'cotizar',
      component: () => import('@/views/CotizacionView.vue'),
      meta: { title: 'MotoKati - Cotización' }
    },
    {
      path: '/favoritos',
      name: 'favoritos',
      component: () => import('@/views/FavoritosView.vue'),
      meta: { title: 'MotoKati - Favoritos' }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: 'MotoKati - Login' }
    },
    // ── Panel Administrativo ────────────────────────────
    {
      path: '/admin',
      component: () => import('@/views/admin/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: () => import('@/views/admin/DashboardView.vue'),
          meta: { title: 'Admin - Dashboard' }
        },
        {
          path: 'inventario',
          name: 'admin-inventario',
          component: () => import('@/views/admin/InventarioView.vue'),
          meta: { title: 'Admin - Inventario' }
        },
        {
          path: 'cotizaciones',
          name: 'admin-cotizaciones',
          component: () => import('@/views/admin/CotizacionesAdminView.vue'),
          meta: { title: 'Admin - Cotizaciones' }
        },
        {
          path: 'usuarios',
          name: 'admin-usuarios',
          component: () => import('@/views/admin/UsuariosAdminView.vue'),
          meta: { title: 'Admin - Personal' }
        }
      ]
    },
    // ── 404 ────────────────────────────────────────────
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

// Actualizar título de pestaña en cada navegación
router.afterEach((to) => {
  document.title = to.meta.title || 'MotoKati'
})

router.beforeEach((to, from, next) => {
  const isAuthRoute = to.path.startsWith('/admin')
  const isAuthenticated = !!localStorage.getItem('mk_token')

  if (isAuthRoute && !isAuthenticated) {
    next('/login')
  } else if (to.path === '/login' && isAuthenticated) {
    next('/admin')
  } else {
    next()
  }
})

export default router
