<template>
  <main class="login-page">
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <span class="logo-icon">🏍️</span>
          <h2>Moto<strong>Kati</strong></h2>
          <p>Acceso administrativo</p>
        </div>

        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label class="form-label">Correo electrónico</label>
            <input 
              v-model="email" 
              type="email" 
              class="input" 
              placeholder="admin@motoskati.com" 
              required 
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <input 
              v-model="password" 
              type="password" 
              class="input" 
              placeholder="••••••••" 
              required 
            />
          </div>

          <button 
            type="submit" 
            class="btn btn-primary btn-lg" 
            :disabled="authStore.cargando"
            style="width: 100%; justify-content: center; margin-top: 10px;"
          >
            {{ authStore.cargando ? '⏳ Verificando...' : 'Entrar' }}
          </button>
        </form>

        <div class="login-footer">
          <RouterLink to="/" class="back-link">← Volver a la tienda</RouterLink>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const email = ref('')
const password = ref('')
const authStore = useAuthStore()
const uiStore = useUiStore()
const router = useRouter()

async function handleLogin() {
  try {
    await authStore.login(email.value, password.value)
    router.push('/admin')
  } catch (error) {
    uiStore.error(error.message)
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  background-image: radial-gradient(circle at 15% 50%, rgba(59, 130, 246, 0.08), transparent 25%),
                    radial-gradient(circle at 85% 30%, rgba(249, 115, 22, 0.08), transparent 25%);
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 400px;
}

.login-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 40px 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 12px;
}

.login-header h2 {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.login-header h2 strong {
  color: var(--accent-blue-light);
}

.login-header p {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-footer {
  margin-top: 24px;
  text-align: center;
  border-top: 1px solid var(--border);
  padding-top: 20px;
}

.back-link {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.9rem;
  transition: var(--transition);
}

.back-link:hover {
  color: var(--text-primary);
}
</style>
