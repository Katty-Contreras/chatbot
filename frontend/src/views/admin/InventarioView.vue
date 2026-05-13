<template>
  <div class="inventario">
    <!-- Header -->
    <div class="inv-header">
      <div>
        <h2 class="inv-title">Inventario de Motos</h2>
        <p class="inv-sub">{{ motosStore.motos.length }} motos registradas</p>
      </div>
      <button v-if="authStore.isSuperadmin" class="btn btn-primary" @click="abrirModal()">
        ➕ Nueva Moto
      </button>
    </div>

    <!-- Búsqueda rápida -->
    <div class="inv-toolbar">
      <div class="search-wrap" style="flex:1; max-width:400px;">
        <input v-model="busqueda" type="text" placeholder="Buscar por nombre, marca o modelo..." class="input" />
      </div>
      <select v-model="filtroEstado" class="input" style="width:160px;">
        <option value="">Todos</option>
        <option value="activo">Activo</option>
        <option value="agotado">Agotado</option>
        <option value="descontinuado">Descontinuado</option>
      </select>
    </div>

    <!-- Tabla -->
    <div class="table-container">
      <!-- Loading -->
      <div v-if="motosStore.cargando" class="loading-state">
        <div class="spinner" />
        <p>Cargando inventario...</p>
      </div>

      <!-- Sin datos -->
      <div v-else-if="motosFiltradas.length === 0" class="empty-state">
        <span>📦</span>
        <h3>Sin motos en inventario</h3>
        <p>Agrega la primera moto usando el botón "Nueva Moto"</p>
      </div>

      <!-- Tabla de datos -->
      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Marca / Modelo</th>
              <th>Tipo</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Promo</th>
              <th style="text-align:right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="moto in motosFiltradas" :key="moto._id">
              <td data-label="Imagen">
                <div class="table-img">
                  <img v-if="moto.imagen" :src="moto.imagen" :alt="moto.nombre" @error="e=>e.target.style.opacity=0" />
                  <span v-else>🏍️</span>
                </div>
              </td>
              <td data-label="Nombre">
                <p class="td-name">{{ moto.nombre }}</p>
              </td>
              <td data-label="Marca / Modelo">
                <p class="td-brand">{{ moto.marca }}</p>
                <p class="td-model">{{ moto.modelo }}</p>
              </td>
              <td data-label="Tipo">
                <span class="badge badge-gray">{{ moto.tipo || '—' }}</span>
              </td>
              <td data-label="Precio">
                <p class="td-price">{{ fmt(moto.precio) }}</p>
              </td>
              <td data-label="Stock">
                <span :class="['stock-pill', moto.stock===0?'stock-zero': moto.stock<=3?'stock-low':'stock-ok']">
                  {{ moto.stock }}
                </span>
              </td>
              <td data-label="Estado">
                <span class="badge" :class="{ 'badge-green': moto.estado==='activo', 'badge-red': moto.estado==='agotado', 'badge-gray': moto.estado==='descontinuado' }">
                  {{ moto.estado }}
                </span>
              </td>
              <td data-label="Promo">
                <span v-if="moto.enPromocion" class="badge badge-orange">🔥 {{ moto.descuento }}%</span>
                <span v-else class="td-null">—</span>
              </td>
              <td data-label="Acciones" v-if="authStore.isSuperadmin">
                <div class="td-actions">
                  <button class="btn btn-ghost btn-sm" @click="abrirModal(moto)" title="Editar">✏️</button>
                  <button class="btn btn-danger btn-sm" @click="confirmarEliminar(moto)" title="Eliminar">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── Modal crear/editar ─────────────────────────────────────────────── -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="modalAbierto" class="modal-overlay" @click.self="cerrarModal">
          <div class="modal" @click.stop>
            <div class="modal-header">
              <h3>{{ editando ? '✏️ Editar Moto' : '➕ Nueva Moto' }}</h3>
              <button class="modal-close" @click="cerrarModal">✕</button>
            </div>

            <form @submit.prevent="guardarMoto" class="modal-form">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Nombre *</label>
                  <input v-model="form.nombre" class="input" placeholder="Honda CBR 600RR" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Marca *</label>
                  <input v-model="form.marca" class="input" placeholder="Honda" required />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Modelo *</label>
                  <input v-model="form.modelo" class="input" placeholder="2024" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Tipo</label>
                  <select v-model="form.tipo" class="input">
                    <option value="">Seleccionar...</option>
                    <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Precio (COP) *</label>
                  <input v-model.number="form.precio" type="number" class="input" placeholder="5000000" required min="0" />
                </div>
                <div class="form-group">
                  <label class="form-label">Stock *</label>
                  <input v-model.number="form.stock" type="number" class="input" placeholder="10" required min="0" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Cilindrada (cc)</label>
                  <input v-model.number="form.cilindrada" type="number" class="input" placeholder="600" min="0" />
                </div>
                <div class="form-group">
                  <label class="form-label">Estado</label>
                  <select v-model="form.estado" class="input">
                    <option value="activo">Activo</option>
                    <option value="agotado">Agotado</option>
                    <option value="descontinuado">Descontinuado</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">URL de imagen</label>
                <input v-model="form.imagen" class="input" placeholder="https://..." />
                <div v-if="form.imagen" class="img-preview" style="margin-top:10px;">
                  <img :src="form.imagen" @error="e=>e.target.style.display='none'" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Descripción</label>
                <textarea v-model="form.descripcion" class="input" rows="3" placeholder="Describe la moto..." />
              </div>

              <!-- Promo -->
              <div class="promo-section">
                <label class="toggle-label">
                  <input type="checkbox" v-model="form.enPromocion" />
                  En promoción 🔥
                </label>
                <div v-if="form.enPromocion" class="form-row" style="margin-top:10px;">
                  <div class="form-group">
                    <label class="form-label">Precio anterior</label>
                    <input v-model.number="form.precioAnterior" type="number" class="input" placeholder="6000000" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">% Descuento</label>
                    <input v-model.number="form.descuento" type="number" class="input" placeholder="15" min="0" max="100" />
                  </div>
                </div>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-ghost" @click="cerrarModal">Cancelar</button>
                <button type="submit" class="btn btn-primary" :disabled="guardando">
                  {{ guardando ? '⏳ Guardando...' : editando ? '💾 Actualizar' : '✅ Crear Moto' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>

      <!-- Modal confirmar eliminar -->
      <Transition name="fade">
        <div v-if="motoAEliminar" class="modal-overlay" @click.self="motoAEliminar=null">
          <div class="modal modal-sm">
            <div class="modal-header">
              <h3>🗑️ Eliminar Moto</h3>
              <button class="modal-close" @click="motoAEliminar=null">✕</button>
            </div>
            <div style="padding:16px 24px;">
              <p>¿Estás seguro de eliminar <strong>{{ motoAEliminar.nombre }}</strong>?</p>
              <p style="color:var(--text-muted); font-size:0.85rem; margin-top:6px;">Esta acción no se puede deshacer.</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="motoAEliminar=null">Cancelar</button>
              <button class="btn btn-danger" @click="eliminarMoto" :disabled="eliminando">
                {{ eliminando ? '⏳...' : '🗑️ Eliminar' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useMotosStore } from '@/stores/motosStore.js'
import { useUiStore } from '@/stores/uiStore.js'
import { useAuthStore } from '@/stores/authStore'

const motosStore = useMotosStore()
const uiStore = useUiStore()
const authStore = useAuthStore()

const busqueda = ref('')
const filtroEstado = ref('')
const modalAbierto = ref(false)
const editando = ref(null)
const guardando = ref(false)
const motoAEliminar = ref(null)
const eliminando = ref(false)

const tipos = ['Deportiva', 'Naked', 'Scooter', 'Custom', 'Adventure', 'Enduro', 'Touring', 'Café Racer']

const defaultForm = () => ({
  nombre: '', marca: '', modelo: '', tipo: '', precio: 0, stock: 0,
  cilindrada: 0, imagen: '', descripcion: '', estado: 'activo',
  enPromocion: false, precioAnterior: 0, descuento: 0
})

const form = ref(defaultForm())

const motosFiltradas = computed(() => motosStore.motos.filter(m => {
  const q = busqueda.value.toLowerCase()
  const matchQ = !q || m.nombre.toLowerCase().includes(q) || m.marca.toLowerCase().includes(q) || m.modelo.toLowerCase().includes(q)
  const matchE = !filtroEstado.value || m.estado === filtroEstado.value
  return matchQ && matchE
}))

function fmt(v) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v)
}

function abrirModal(moto = null) {
  editando.value = moto
  form.value = moto ? { ...moto } : defaultForm()
  modalAbierto.value = true
}

function cerrarModal() { modalAbierto.value = false; editando.value = null; form.value = defaultForm() }

async function guardarMoto() {
  guardando.value = true
  try {
    if (editando.value) {
      await motosStore.actualizarMoto(editando.value._id, form.value)
      uiStore.success('✅ Moto actualizada')
    } else {
      await motosStore.crearMoto(form.value)
      uiStore.success('🏍️ Moto creada exitosamente')
    }
    cerrarModal()
  } catch (e) {
    uiStore.error(e.message)
  } finally {
    guardando.value = false
  }
}

function confirmarEliminar(moto) { motoAEliminar.value = moto }

async function eliminarMoto() {
  eliminando.value = true
  try {
    await motosStore.eliminarMoto(motoAEliminar.value._id)
    uiStore.success('🗑️ Moto eliminada')
    motoAEliminar.value = null
  } catch (e) {
    uiStore.error(e.message)
  } finally {
    eliminando.value = false
  }
}

onMounted(() => motosStore.cargarMotos())
</script>

<style scoped>
.inventario { display: flex; flex-direction: column; gap: 20px; }
.inv-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.inv-title { font-size: 1.2rem; font-weight: 800; }
.inv-sub { font-size: 0.82rem; color: var(--text-muted); margin-top: 2px; }
.inv-toolbar { display: flex; gap: 12px; flex-wrap: wrap; }

/* Table */
.table-container { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
.table-img { width: 44px; height: 44px; border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-secondary); display:flex; align-items:center; justify-content:center; font-size:1.4rem; }
.table-img img { width:100%; height:100%; object-fit:cover; }
.td-name { font-size:0.88rem; font-weight:600; }
.td-brand { font-size:0.85rem; font-weight:600; }
.td-model { font-size:0.76rem; color:var(--text-muted); }
.td-price { font-size:0.88rem; font-weight:700; color:var(--accent-blue-light); }
.td-null { color:var(--text-muted); font-size:0.85rem; }
.td-actions { display:flex; gap:6px; justify-content:flex-end; }

.stock-pill { padding:3px 10px; border-radius:var(--radius-full); font-size:0.78rem; font-weight:700; }
.stock-ok  { background:var(--success-bg); color:var(--success); }
.stock-low { background:var(--warning-bg); color:var(--warning); }
.stock-zero{ background:var(--danger-bg);  color:var(--danger); }

/* Loading / Empty */
.loading-state, .empty-state {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  padding:60px; gap:12px; text-align:center;
}
.empty-state span { font-size:3rem; }
.empty-state h3 { font-size:1.1rem; }
.empty-state p  { font-size:0.85rem; color:var(--text-muted); }
.spinner { width:36px; height:36px; border:3px solid var(--border); border-top-color:var(--accent-blue); border-radius:50%; animation:spin 0.8s linear infinite; }

/* Modal */
.modal-overlay {
  position:fixed; inset:0; z-index:2000;
  background:rgba(0,0,0,0.7); backdrop-filter:blur(6px);
  display:flex; align-items:center; justify-content:center; padding:20px;
}
.modal {
  background:var(--bg-secondary); border:1px solid var(--border);
  border-radius:var(--radius-xl); width:100%; max-width:600px;
  max-height:90vh; overflow-y:auto;
  box-shadow:0 24px 80px rgba(0,0,0,0.6);
}
.modal-sm { max-width:380px; }
.modal-header {
  display:flex; align-items:center; justify-content:space-between;
  padding:20px 24px; border-bottom:1px solid var(--border);
}
.modal-header h3 { font-size:1rem; font-weight:700; }
.modal-close { background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:1rem; }
.modal-close:hover { color:var(--text-primary); }
.modal-form { padding:20px 24px; display:flex; flex-direction:column; gap:14px; }
.form-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.img-preview { margin-top:8px; border-radius:var(--radius); overflow:hidden; max-height:140px; }
.img-preview img { width:100%; object-fit:cover; max-height:140px; }
.promo-section { padding:14px; border-radius:var(--radius); background:var(--bg-card); border:1px solid var(--border); }
.toggle-label { display:flex; align-items:center; gap:10px; cursor:pointer; font-size:0.88rem; font-weight:500; }
.toggle-label input { width:16px; height:16px; accent-color:var(--accent-orange); }
.modal-footer {
  display:flex; justify-content:flex-end; gap:10px;
  padding:16px 24px; border-top:1px solid var(--border);
}
</style>
