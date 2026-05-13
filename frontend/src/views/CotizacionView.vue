<template>
  <main class="cot-page">
    <div class="container">
      <div class="page-header">
        <h1>💰 Cotización</h1>
        <p>Completa tu solicitud y nos comunicaremos contigo</p>
      </div>

      <div class="cot-layout">
        <!-- ── Carrito ────────────────────────────────────────────────────── -->
        <div class="cot-carrito">
          <div class="panel">
            <h2 class="panel-title">Motos seleccionadas</h2>

            <div v-if="cotStore.carritoVacio" class="empty-cart">
              <span>🛒</span>
              <p>Tu carrito está vacío</p>
              <RouterLink to="/catalogo" class="btn btn-primary">Ver catálogo</RouterLink>
            </div>

            <div v-else>
              <div class="carrito-items">
                <div v-for="item in cotStore.carrito" :key="item.motoId" class="carrito-item">
                  <div class="item-img">
                    <img v-if="item.imagen" :src="item.imagen" :alt="item.nombre" @error="e => e.target.style.display='none'" />
                    <span v-else>🏍️</span>
                  </div>
                  <div class="item-info">
                    <p class="item-nombre">{{ item.nombre }}</p>
                    <p class="item-sub">{{ item.marca }} · {{ item.modelo }}</p>
                    <p class="item-precio">{{ fmt(item.precio) }} × {{ item.cantidad }}</p>
                  </div>
                  <div class="item-actions">
                    <div class="qty-mini">
                      <button @click="cambiarCantidad(item, -1)">−</button>
                      <span>{{ item.cantidad }}</span>
                      <button @click="cambiarCantidad(item, 1)">+</button>
                    </div>
                    <p class="item-subtotal">{{ fmt(item.precio * item.cantidad) }}</p>
                    <button class="btn-remove" @click="cotStore.quitarDelCarrito(item.motoId)" title="Quitar">✕</button>
                  </div>
                </div>
              </div>

              <div class="total-row">
                <span>Total estimado</span>
                <strong>{{ fmt(cotStore.totalCarrito) }}</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Formulario ────────────────────────────────────────────────── -->
        <div class="cot-form">
          <div class="panel">
            <h2 class="panel-title">Tus datos</h2>

            <form @submit.prevent="enviarCotizacion" class="form-grid">
              <div class="form-group">
                <label class="form-label">Nombre completo *</label>
                <input v-model="form.nombre" class="input" placeholder="Juan Pérez" required />
              </div>
              <div class="form-group">
                <label class="form-label">Correo electrónico *</label>
                <input v-model="form.email" type="email" class="input" placeholder="juan@correo.com" required />
              </div>
              <div class="form-group">
                <label class="form-label">Teléfono</label>
                <input v-model="form.telefono" class="input" placeholder="300 123 4567" />
              </div>
              <div class="form-group" style="grid-column:1/-1;">
                <label class="form-label">Notas adicionales</label>
                <textarea v-model="form.notas" class="input" placeholder="¿Tienes alguna pregunta o comentario?" rows="3" />
              </div>

              <div style="grid-column:1/-1; display:flex; flex-direction:column; gap:12px;">
                <button
                  type="submit"
                  class="btn btn-orange btn-lg"
                  :disabled="cotStore.carritoVacio || enviando"
                  style="width:100%; justify-content:center;"
                >
                  <span v-if="enviando">⏳ Enviando...</span>
                  <span v-else>📋 Enviar Cotización</span>
                </button>
                <button type="button" class="btn btn-ghost" @click="cotStore.limpiarCarrito()" :disabled="cotStore.carritoVacio" style="width:100%;justify-content:center;">
                  🗑️ Limpiar carrito
                </button>
              </div>
            </form>
          </div>

          <!-- Cotización exitosa -->
          <Transition name="fade">
            <div v-if="cotizacionCreada" class="success-panel">
              <div class="success-icon">✅</div>
              <h3>¡Cotización enviada!</h3>
              <p>Tu número de referencia es:</p>
              <code class="ref-code">{{ cotizacionCreada.numeroReferencia }}</code>
              <p class="success-sub">Nos comunicaremos contigo a <strong>{{ form.email }}</strong> en las próximas horas.</p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <RouterLink to="/catalogo" class="btn btn-primary">Ver más motos</RouterLink>
                <button class="btn btn-ghost" @click="cotizacionCreada = null">Nueva cotización</button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'
import { useUiStore } from '@/stores/uiStore.js'

const cotStore = useCotizacionesStore()
const uiStore = useUiStore()

const enviando = ref(false)
const cotizacionCreada = ref(null)

const form = ref({ nombre: '', email: '', telefono: '', notas: '' })

function fmt(v) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v)
}

function cambiarCantidad(item, delta) {
  const nueva = item.cantidad + delta
  if (nueva < 1) return cotStore.quitarDelCarrito(item.motoId)
  cotStore.actualizarCantidad(item.motoId, nueva)
}

async function enviarCotizacion() {
  if (cotStore.carritoVacio) return uiStore.warning('Agrega al menos una moto')
  enviando.value = true
  try {
    const result = await cotStore.crearCotizacion(form.value)
    cotizacionCreada.value = result
    uiStore.success('🎉 ¡Cotización enviada exitosamente!')
    form.value = { nombre: '', email: '', telefono: '', notas: '' }
  } catch (e) {
    uiStore.error(e.message || 'Error al enviar la cotización')
  } finally {
    enviando.value = false
  }
}
</script>

<style scoped>
.cot-page { min-height: 100vh; padding: calc(var(--navbar-height) + 32px) 0 60px; }
.container { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
.page-header { margin-bottom: 32px; }
.page-header h1 { font-size: clamp(1.8rem, 4vw, 2.4rem); font-weight: 800; }
.page-header p { color: var(--text-secondary); margin-top: 6px; }

.cot-layout { display: grid; grid-template-columns: 1fr 420px; gap: 24px; align-items: start; }

.panel {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-lg); padding: 24px;
  display: flex; flex-direction: column; gap: 20px;
}
.panel-title { font-size: 1.1rem; font-weight: 700; }

/* Carrito vacío */
.empty-cart { text-align: center; padding: 40px 0; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.empty-cart span { font-size: 3rem; }
.empty-cart p { color: var(--text-muted); }

/* Items */
.carrito-items { display: flex; flex-direction: column; gap: 12px; }
.carrito-item {
  display: flex; align-items: center; gap: 14px;
  padding: 12px; border-radius: var(--radius);
  background: var(--bg-secondary); border: 1px solid var(--border);
  transition: var(--transition);
}
.carrito-item:hover { border-color: var(--border-blue); }
.item-img {
  width: 60px; height: 60px; flex-shrink: 0;
  border-radius: var(--radius-sm); overflow: hidden;
  background: var(--bg-card); display: flex; align-items: center; justify-content: center;
  font-size: 2rem;
}
.item-img img { width: 100%; height: 100%; object-fit: cover; }
.item-info { flex: 1; min-width: 0; }
.item-nombre { font-weight: 600; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.item-sub { font-size: 0.78rem; color: var(--text-muted); }
.item-precio { font-size: 0.82rem; color: var(--text-secondary); margin-top: 2px; }
.item-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.qty-mini {
  display: flex; align-items: center;
  border: 1px solid var(--border); border-radius: var(--radius-sm); overflow: hidden;
}
.qty-mini button { width: 28px; height: 28px; background: var(--bg-card); border: none; color: var(--text-primary); cursor: pointer; font-size: 1rem; }
.qty-mini button:hover { background: var(--bg-card-hover); }
.qty-mini span { width: 32px; text-align: center; font-size: 0.85rem; font-weight: 600; border-left: 1px solid var(--border); border-right: 1px solid var(--border); line-height: 28px; }
.item-subtotal { font-size: 0.88rem; font-weight: 700; color: var(--accent-blue-light); }
.btn-remove { background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 0.8rem; transition: var(--transition); }
.btn-remove:hover { color: var(--danger); }

.total-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 0 0; border-top: 1px solid var(--border);
  font-size: 0.95rem;
}
.total-row strong { font-size: 1.4rem; font-family: var(--font-display); color: var(--accent-blue-light); }

/* Formulario */
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

/* Éxito */
.success-panel {
  margin-top: 20px;
  background: var(--success-bg); border: 1px solid rgba(16,185,129,0.3);
  border-radius: var(--radius-lg); padding: 32px;
  text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px;
}
.success-icon { font-size: 3rem; }
.success-panel h3 { font-size: 1.4rem; font-weight: 700; color: var(--success); }
.ref-code {
  font-size: 1rem; font-weight: 700; font-family: monospace;
  background: rgba(0,0,0,0.3); padding: 8px 20px; border-radius: var(--radius);
  color: var(--success); letter-spacing: 0.1em;
}
.success-sub { font-size: 0.88rem; color: var(--text-secondary); }

@media (max-width: 900px) {
  .cot-layout { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
