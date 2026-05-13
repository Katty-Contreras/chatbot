import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUiStore } from './uiStore'

// Credenciales locales (sin backend)
const CREDENCIALES = [
  { email: 'admin@motoskati.com', password: 'admin123', nombre: 'Administrador', rol: 'superadmin' },
  { email: 'vendedor@motoskati.com', password: 'vendedor123', nombre: 'Vendedor', rol: 'vendedor' },
]

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('mk_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('mk_user')) || null)
  const cargando = ref(false)
  const uiStore = useUiStore()

  const isAuthenticated = computed(() => !!token.value)
  const isSuperadmin = computed(() => user.value?.rol === 'superadmin')
  const isVendedor = computed(() => user.value?.rol === 'vendedor')

  function setSession(data) {
    token.value = data.access_token
    user.value = data.user
    localStorage.setItem('mk_token', data.access_token)
    localStorage.setItem('mk_user', JSON.stringify(data.user))
  }

  function clearSession() {
    token.value = null
    user.value = null
    localStorage.removeItem('mk_token')
    localStorage.removeItem('mk_user')
  }

  async function login(email, password) {
    cargando.value = true
    try {
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 500))

      const credencial = CREDENCIALES.find(
        c => c.email === email && c.password === password
      )

      if (!credencial) {
        throw new Error('Credenciales inválidas')
      }

      const data = {
        access_token: 'local_token_' + Date.now(),
        user: {
          nombre: credencial.nombre,
          email: credencial.email,
          rol: credencial.rol,
        },
      }

      setSession(data)
      uiStore.success(`Bienvenido, ${data.user.nombre}`)
      return true
    } finally {
      cargando.value = false
    }
  }

  function logout() {
    clearSession()
    uiStore.info('Sesión cerrada')
  }

  return {
    token, user, cargando,
    isAuthenticated, isSuperadmin, isVendedor,
    login, logout
  }
})
