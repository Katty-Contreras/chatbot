<template>
  <div class="user-admin">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Personal y Roles</h2>
        <p class="page-sub">Gestión de acceso al panel administrativo</p>
      </div>
      <button class="btn btn-primary" @click="abrirModal()">
        ➕ Nuevo Usuario
      </button>
    </div>

    <!-- Loading -->
    <div v-if="cargando" class="loading-state">
      <div class="spinner" />
      <p>Cargando personal...</p>
    </div>

    <!-- Vacío -->
    <div v-else-if="usuarios.length === 0" class="empty-state">
      <span>👥</span>
      <h3>Aún no se ha cargado el personal</h3>
    </div>

    <!-- Lista de Usuarios -->
    <div v-else class="table-container">
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo Electrónico</th>
              <th>Rol Assigned</th>
              <th style="text-align:right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="usr in usuarios" :key="usr._id">
              <td data-label="Nombre"><p style="font-weight:600;font-size:0.9rem;">{{ usr.nombre }}</p></td>
              <td data-label="Correo">{{ usr.email }}</td>
              <td data-label="Rol">
                <span class="badge" :class="usr.rol === 'superadmin' ? 'badge-blue' : 'badge-orange'">
                  {{ usr.rol === 'superadmin' ? 'Superadmin' : 'Vendedor' }}
                </span>
              </td>
              <td data-label="Acciones" style="text-align:right;">
                <button
                  v-if="usr.email !== authStore.user?.email && usr.email !== 'admin@motoskati.com'"
                  class="btn btn-danger btn-sm"
                  @click="confirmar(usr)"
                  title="Revocar acceso"
                >
                  🗑️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Crear -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="modalAbierto" class="modal-overlay" @click.self="cerrarModal">
          <div class="modal modal-sm">
            <div class="modal-header">
              <h3>Agregar Usuario</h3>
              <button class="modal-close" @click="cerrarModal">✕</button>
            </div>
            <form @submit.prevent="crearUsuario" class="modal-body" style="padding-top:20px;">
              <div class="form-group">
                <label class="form-label">Nombre Completo</label>
                <input v-model="form.nombre" type="text" class="input" required placeholder="Carlos Vendedor" />
              </div>
              <div class="form-group">
                <label class="form-label">Correo Electrónico (Login)</label>
                <input v-model="form.email" type="email" class="input" required placeholder="carlos@correo.com" />
              </div>
              <div class="form-group">
                <label class="form-label">Contraseña Temporal</label>
                <input v-model="form.password" type="password" class="input" required placeholder="motos123" />
              </div>
              <div class="form-group">
                <label class="form-label">Nivel de Acceso</label>
                <select v-model="form.rol" class="input">
                  <option value="vendedor">Vendedor (Ver y Cotizar)</option>
                  <option value="superadmin">Superadmin (Acceso Total)</option>
                </select>
              </div>

              <div class="modal-footer" style="padding-top:20px; border-top:1px solid var(--border);">
                <button type="button" class="btn btn-ghost" @click="cerrarModal">Cancelar</button>
                <button type="submit" class="btn btn-primary" :disabled="guardando">
                  {{ guardando ? '⏳ Creando...' : 'Crear Acceso' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUiStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import api from '@/api'

const uiStore = useUiStore()
const authStore = useAuthStore()

const usuarios = ref([])
const cargando = ref(true)

const modalAbierto = ref(false)
const form = ref({ nombre: '', email: '', password: '', rol: 'vendedor' })
const guardando = ref(false)

async function cargarUsuarios() {
  cargando.value = true
  try {
    const { data } = await api.get('/users')
    usuarios.value = data
  } catch (error) {
    uiStore.error('Error cargando personal')
  } finally {
    cargando.value = false
  }
}

function abrirModal() {
  form.value = { nombre: '', email: '', password: '', rol: 'vendedor' }
  modalAbierto.value = true
}

function cerrarModal() {
  modalAbierto.value = false
}

async function crearUsuario() {
  guardando.value = true
  try {
    await api.post('/users', form.value)
    uiStore.success('✅ Usuario creado exitosamente')
    await cargarUsuarios()
    cerrarModal()
  } catch (error) {
    uiStore.error('No se pudo crear el usuario')
  } finally {
    guardando.value = false
  }
}

async function confirmar(usr) {
  if (confirm(`¿Estás seguro de eliminar el acceso a ${usr.nombre}?`)) {
    try {
      await api.delete(`/users/${usr._id}`)
      uiStore.success('🗑️ Usuario eliminado')
      await cargarUsuarios()
    } catch (e) {
      uiStore.error('Error eliminando usuario')
    }
  }
}

onMounted(() => {
  cargarUsuarios()
})
</script>

<style scoped>
.user-admin { display:flex; flex-direction:column; gap:20px; }
.page-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
.page-title { font-size:1.2rem; font-weight:800; }
.page-sub { font-size:0.82rem; color:var(--text-muted); margin-top:2px; }

.table-container { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius-lg); overflow:hidden; }

.loading-state, .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:60px; gap:12px; text-align:center; }
.empty-state span { font-size:3rem; }
.spinner { width:36px; height:36px; border:3px solid var(--border); border-top-color:var(--accent-blue); border-radius:50%; animation:spin 0.8s linear infinite; }

/* Modal */
.modal-overlay { position:fixed; inset:0; z-index:2000; background:rgba(0,0,0,0.7); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; padding:20px; }
.modal { background:var(--bg-secondary); border:1px solid var(--border); border-radius:var(--radius-xl); width:100%; max-width:560px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 80px rgba(0,0,0,0.6); }
.modal-sm { max-width:400px; }
.modal-header { display:flex; align-items:center; justify-content:space-between; padding:18px 24px; border-bottom:1px solid var(--border); }
.modal-header h3 { font-size:1rem; font-weight:700; }
.modal-close { background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:1rem; }
.form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom:14px; }
.modal-footer { display:flex; justify-content:flex-end; gap:10px; margin-top: 10px; }

@media (max-width: 768px) {
  ::v-deep(table) { display: block; width: 100%; }
  ::v-deep(thead) { display: none; }
  ::v-deep(tbody) { display: flex; flex-direction: column; gap: 12px; }
  ::v-deep(tr) { display: flex; flex-direction: column; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px; }
  ::v-deep(td) { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); padding: 8px 0; }
  ::v-deep(td:last-child) { border-bottom: none; }
  ::v-deep(td::before) { content: attr(data-label); font-weight: 600; font-size: 0.8rem; color: var(--text-muted); }
}
</style>
