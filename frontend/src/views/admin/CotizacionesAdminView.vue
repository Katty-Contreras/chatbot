<template>
  <div class="cots-admin">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Gestión de Cotizaciones</h2>
        <p class="page-sub">{{ cotStore.cotizaciones.length }} cotizaciones en total</p>
      </div>
      <div class="header-stats">
        <div class="stat-pill">
          <span class="pill-dot pending" /> Pendientes: {{ pendientesCount }}
        </div>
        <div class="stat-pill">
          <span class="pill-dot approved" /> Aprobadas: {{ aprobadasCount }}
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="toolbar">
      <input v-model="busqueda" class="input" placeholder="Buscar cliente o email..." style="flex:1;max-width:320px;" />
      <select v-model="filtroEstado" class="input" style="width:160px;">
        <option value="">Todos los estados</option>
        <option value="pendiente">Pendiente</option>
        <option value="aprobada">Aprobada</option>
        <option value="completada">Completada</option>
        <option value="rechazada">Rechazada</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="cotStore.cargando" class="loading-state">
      <div class="spinner" />
      <p>Cargando cotizaciones...</p>
    </div>

    <!-- Vacío -->
    <div v-else-if="cotsFiltradas.length === 0" class="empty-state">
      <span>📋</span>
      <h3>Sin cotizaciones</h3>
      <p>Aún no hay cotizaciones registradas</p>
    </div>

    <!-- Tabla -->
    <div v-else class="table-container">
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Referencia</th>
              <th>Cliente</th>
              <th>Motos</th>
              <th>Total</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th style="text-align:right;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cot in cotsFiltradas" :key="cot._id">
              <td data-label="Referencia">
                <code class="ref-code">{{ cot.numeroReferencia || cot._id?.slice(-8) }}</code>
              </td>
              <td data-label="Cliente">
                <p class="td-name">{{ cot.clienteNombre }}</p>
                <p class="td-sub">{{ cot.clienteEmail }}</p>
                <p v-if="cot.clienteTelefono" class="td-sub">📱 {{ cot.clienteTelefono }}</p>
              </td>
              <td data-label="Motos">
                <div class="items-preview">
                  <div v-for="item in cot.items" :key="item.motoId" class="item-chip">
                    {{ item.nombre }} ×{{ item.cantidad }}
                  </div>
                </div>
              </td>
              <td data-label="Total">
                <p class="td-price">{{ fmt(cot.total) }}</p>
              </td>
              <td data-label="Fecha">
                <p class="td-date">{{ formatFecha(cot.createdAt) }}</p>
              </td>
              <td data-label="Estado">
                <span class="badge" :class="estadoBadge(cot.estado)">{{ cot.estado }}</span>
              </td>
              <td data-label="Acciones">
                <div class="td-actions">
                  <!-- Cambiar estado -->
                  <select
                    class="input input-sm estado-select"
                    :value="cot.estado"
                    @change="cambiarEstado(cot._id, $event.target.value)"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="aprobada">Aprobada</option>
                    <option value="completada">Completada</option>
                    <option value="rechazada">Rechazada</option>
                  </select>
                  <!-- Ver detalle -->
                  <button class="btn btn-ghost btn-sm" @click="verDetalle(cot)" title="Ver detalle">👁️</button>
                  <!-- Eliminar -->
                  <button v-if="authStore.isSuperadmin" class="btn btn-danger btn-sm" @click="confirmarEliminar(cot)" title="Eliminar">🗑️</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── Modal Detalle ───────────────────────────────────────────────────── -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="cotDetalle" class="modal-overlay" @click.self="cotDetalle=null">
          <div class="modal">
            <div class="modal-header">
              <h3>📋 Detalle de Cotización</h3>
              <button class="modal-close" @click="cotDetalle=null">✕</button>
            </div>
            <div class="modal-body">
              <div class="detalle-section">
                <h4>Cliente</h4>
                <p><strong>{{ cotDetalle.clienteNombre }}</strong></p>
                <p>{{ cotDetalle.clienteEmail }}</p>
                <p v-if="cotDetalle.clienteTelefono">📱 {{ cotDetalle.clienteTelefono }}</p>
              </div>
              <div class="detalle-section">
                <h4>Motos Solicitadas</h4>
                <div v-for="item in cotDetalle.items" :key="item.motoId" class="detalle-item">
                  <div class="di-img">
                    <img v-if="item.imagen" :src="item.imagen" @error="e=>e.target.style.opacity=0" />
                    <span v-else>🏍️</span>
                  </div>
                  <div class="di-info">
                    <p class="di-name">{{ item.nombre }}</p>
                    <p class="di-sub">{{ item.marca }} · {{ item.modelo }}</p>
                  </div>
                  <div class="di-right">
                    <p class="di-qty">×{{ item.cantidad }}</p>
                    <p class="di-price">{{ fmt(item.subtotal) }}</p>
                  </div>
                </div>
              </div>
              <div class="detalle-total">
                <span>Total</span>
                <strong>{{ fmt(cotDetalle.total) }}</strong>
              </div>
              <div v-if="cotDetalle.notas" class="detalle-section">
                <h4>Notas</h4>
                <p>{{ cotDetalle.notas }}</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Confirmar eliminar -->
      <Transition name="fade">
        <div v-if="cotAEliminar" class="modal-overlay" @click.self="cotAEliminar=null">
          <div class="modal modal-sm">
            <div class="modal-header">
              <h3>🗑️ Eliminar Cotización</h3>
              <button class="modal-close" @click="cotAEliminar=null">✕</button>
            </div>
            <div style="padding:16px 24px;">
              <p>¿Eliminar la cotización de <strong>{{ cotAEliminar.clienteNombre }}</strong>?</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="cotAEliminar=null">Cancelar</button>
              <button class="btn btn-danger" @click="eliminarCot" :disabled="eliminando">
                {{ eliminando ? '⏳...' : 'Eliminar' }}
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
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'
import { useUiStore } from '@/stores/uiStore.js'
import { useAuthStore } from '@/stores/authStore'

const cotStore = useCotizacionesStore()
const uiStore = useUiStore()
const authStore = useAuthStore()

const busqueda = ref('')
const filtroEstado = ref('')
const cotDetalle = ref(null)
const cotAEliminar = ref(null)
const eliminando = ref(false)

const cotsFiltradas = computed(() => cotStore.cotizaciones.filter(c => {
  const q = busqueda.value.toLowerCase()
  const matchQ = !q || c.clienteNombre.toLowerCase().includes(q) || c.clienteEmail.toLowerCase().includes(q)
  const matchE = !filtroEstado.value || c.estado === filtroEstado.value
  return matchQ && matchE
}))

const pendientesCount = computed(() => cotStore.cotizaciones.filter(c => c.estado === 'pendiente').length)
const aprobadasCount = computed(() => cotStore.cotizaciones.filter(c => c.estado === 'aprobada').length)

function fmt(v) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v)
}

function estadoBadge(e) {
  return { pendiente:'badge-orange', aprobada:'badge-blue', completada:'badge-green', rechazada:'badge-red' }[e] || 'badge-gray'
}

function formatFecha(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('es-CO', { day:'2-digit', month:'short', year:'numeric' })
}

async function cambiarEstado(id, estado) {
  try {
    await cotStore.actualizarEstado(id, estado)
    uiStore.success(`Estado actualizado a "${estado}"`)
  } catch (e) {
    uiStore.error(e.message)
  }
}

function verDetalle(cot) { cotDetalle.value = cot }
function confirmarEliminar(cot) { cotAEliminar.value = cot }

async function eliminarCot() {
  eliminando.value = true
  try {
    await cotStore.eliminarCotizacion(cotAEliminar.value._id)
    uiStore.success('🗑️ Cotización eliminada')
    cotAEliminar.value = null
  } catch (e) {
    uiStore.error(e.message)
  } finally {
    eliminando.value = false
  }
}

onMounted(() => cotStore.cargarCotizaciones())
</script>

<style scoped>
.cots-admin { display:flex; flex-direction:column; gap:20px; }
.page-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
.page-title { font-size:1.2rem; font-weight:800; }
.page-sub { font-size:0.82rem; color:var(--text-muted); margin-top:2px; }
.header-stats { display:flex; gap:12px; flex-wrap:wrap; }
.stat-pill { display:flex; align-items:center; gap:6px; font-size:0.82rem; color:var(--text-secondary); padding:6px 12px; border-radius:var(--radius-full); background:var(--bg-card); border:1px solid var(--border); }
.pill-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
.pill-dot.pending  { background:var(--warning); box-shadow:0 0 6px var(--warning); }
.pill-dot.approved { background:var(--accent-blue); box-shadow:0 0 6px var(--accent-blue); }

.toolbar { display:flex; gap:12px; flex-wrap:wrap; }
.table-container { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius-lg); overflow:hidden; }
.ref-code { font-size:0.75rem; font-family:monospace; background:var(--bg-secondary); padding:2px 8px; border-radius:4px; color:var(--text-secondary); }
.td-name { font-size:0.88rem; font-weight:600; }
.td-sub  { font-size:0.76rem; color:var(--text-muted); }
.td-price { font-size:0.92rem; font-weight:700; color:var(--accent-blue-light); }
.td-date { font-size:0.8rem; color:var(--text-secondary); }
.td-actions { display:flex; gap:6px; justify-content:flex-end; align-items:center; }
.items-preview { display:flex; flex-direction:column; gap:3px; max-width:200px; }
.item-chip { font-size:0.76rem; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.estado-select { width:130px; font-size:0.78rem; padding:5px 8px; height:30px; }
.input-sm { padding:4px 8px; font-size:0.8rem; }

.loading-state, .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:60px; gap:12px; text-align:center; }
.empty-state span { font-size:3rem; }
.spinner { width:36px; height:36px; border:3px solid var(--border); border-top-color:var(--accent-blue); border-radius:50%; animation:spin 0.8s linear infinite; }

/* Modal */
.modal-overlay { position:fixed; inset:0; z-index:2000; background:rgba(0,0,0,0.7); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; padding:20px; }
.modal { background:var(--bg-secondary); border:1px solid var(--border); border-radius:var(--radius-xl); width:100%; max-width:560px; max-height:90vh; overflow-y:auto; box-shadow:0 24px 80px rgba(0,0,0,0.6); }
.modal-sm { max-width:360px; }
.modal-header { display:flex; align-items:center; justify-content:space-between; padding:18px 24px; border-bottom:1px solid var(--border); }
.modal-header h3 { font-size:1rem; font-weight:700; }
.modal-close { background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:1rem; }
.modal-body { padding:20px 24px; display:flex; flex-direction:column; gap:16px; }
.modal-footer { display:flex; justify-content:flex-end; gap:10px; padding:16px 24px; border-top:1px solid var(--border); }

/* Detalle */
.detalle-section h4 { font-size:0.78rem; text-transform:uppercase; letter-spacing:0.08em; color:var(--text-muted); margin-bottom:8px; }
.detalle-section p { font-size:0.88rem; color:var(--text-secondary); line-height:1.6; }
.detalle-item { display:flex; align-items:center; gap:12px; padding:10px; border-radius:var(--radius); background:var(--bg-card); border:1px solid var(--border); margin-bottom:6px; }
.di-img { width:44px; height:44px; border-radius:var(--radius-sm); background:var(--bg-secondary); display:flex; align-items:center; justify-content:center; overflow:hidden; font-size:1.5rem; flex-shrink:0; }
.di-img img { width:100%; height:100%; object-fit:cover; }
.di-info { flex:1; }
.di-name { font-size:0.88rem; font-weight:600; }
.di-sub  { font-size:0.76rem; color:var(--text-muted); }
.di-right { text-align:right; }
.di-qty  { font-size:0.82rem; color:var(--text-muted); }
.di-price { font-size:0.9rem; font-weight:700; color:var(--accent-blue-light); }
.detalle-total { display:flex; justify-content:space-between; align-items:center; padding:14px; border-radius:var(--radius); background:rgba(59,130,246,0.08); border:1px solid var(--border-blue); font-size:0.9rem; }
.detalle-total strong { font-size:1.2rem; font-family:var(--font-display); color:var(--accent-blue-light); }
</style>
