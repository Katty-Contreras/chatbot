<template>
  <main class="detalle-page">
    <div class="container">
      <!-- Back -->
      <button class="back-btn" @click="router.back()">
        ← Volver al catálogo
      </button>

      <!-- Loading -->
      <div v-if="cargando" class="detalle-grid">
        <div class="skeleton" style="height:450px; border-radius:16px;" />
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="skeleton" style="height:14px;width:40%;" />
          <div class="skeleton" style="height:32px;width:80%;" />
          <div class="skeleton" style="height:14px;width:60%;" />
          <div class="skeleton" style="height:40px;" />
          <div class="skeleton" style="height:100px;" />
          <div class="skeleton" style="height:48px;" />
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="error-state">
        <span>❌</span><h3>Moto no encontrada</h3>
        <RouterLink to="/catalogo" class="btn btn-primary">Ver catálogo</RouterLink>
      </div>

      <!-- Contenido -->
      <div v-else-if="moto" class="detalle-grid">
        <!-- Imagen -->
        <div class="detalle-img-wrap">
          <div v-if="moto.enPromocion" class="promo-badge-lg">🔥 {{ moto.descuento }}% OFF</div>
          <img v-if="moto.imagen && !imgError" :src="moto.imagen" :alt="moto.nombre" class="detalle-img" @error="imgError=true" />
          <div v-else class="detalle-img-placeholder">🏍️</div>
        </div>

        <!-- Datos -->
        <div class="detalle-info">
          <div class="detalle-meta">
            <span class="badge" :class="moto.estado==='activo'?'badge-green':'badge-red'">{{ moto.estado }}</span>
            <span v-if="moto.tipo" class="badge badge-blue">{{ moto.tipo }}</span>
            <span v-if="moto.cilindrada" class="badge badge-gray">{{ moto.cilindrada }}cc</span>
          </div>

          <h1 class="detalle-titulo">{{ moto.nombre }}</h1>
          <p class="detalle-sub">{{ moto.marca }} · {{ moto.modelo }}</p>

          <!-- Precio -->
          <div class="detalle-precio">
            <span v-if="moto.enPromocion && moto.precioAnterior" class="precio-viejo">{{ fmt(moto.precioAnterior) }}</span>
            <span class="precio-actual">{{ fmt(moto.precio) }}</span>
          </div>

          <!-- Descripción -->
          <p v-if="moto.descripcion" class="detalle-desc">{{ moto.descripcion }}</p>

          <!-- Stock -->
          <div class="stock-info" :class="{ 'stock-low': moto.stock <= 3, 'stock-none': moto.stock === 0 }">
            <span>📦</span>
            <span>{{ moto.stock === 0 ? 'Sin stock disponible' : `${moto.stock} unidades disponibles` }}</span>
          </div>

          <!-- Cantidad -->
          <div v-if="moto.stock > 0" class="cantidad-wrap">
            <label class="form-label">Cantidad a cotizar:</label>
            <div class="cantidad-control">
              <button @click="cantidad > 1 && cantidad--" class="qty-btn">−</button>
              <span class="qty-val">{{ cantidad }}</span>
              <button @click="cantidad < moto.stock && cantidad++" class="qty-btn">+</button>
            </div>
          </div>

          <!-- Acciones -->
          <div class="detalle-actions">
            <button class="btn btn-orange btn-lg" :disabled="moto.stock === 0" @click="cotizar" style="flex:1;justify-content:center;">
              💰 Cotizar
            </button>
            <button class="btn btn-ghost btn-lg fav-action" @click="toggleFav" :class="{ active: esFavorito }">
              {{ esFavorito ? '❤️' : '🤍' }}
            </button>
          </div>

          <!-- Specs rápidas -->
          <div class="specs-grid">
            <div class="spec-item"><span class="spec-label">Marca</span><span class="spec-val">{{ moto.marca }}</span></div>
            <div class="spec-item"><span class="spec-label">Modelo</span><span class="spec-val">{{ moto.modelo }}</span></div>
            <div v-if="moto.cilindrada" class="spec-item"><span class="spec-label">Cilindrada</span><span class="spec-val">{{ moto.cilindrada }}cc</span></div>
            <div v-if="moto.tipo" class="spec-item"><span class="spec-label">Tipo</span><span class="spec-val">{{ moto.tipo }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useMotosStore } from '@/stores/motosStore.js'
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'
import { useUiStore } from '@/stores/uiStore.js'

const route = useRoute()
const router = useRouter()
const motosStore = useMotosStore()
const cotStore = useCotizacionesStore()
const uiStore = useUiStore()

const moto = computed(() => motosStore.motoActual)
const cargando = ref(true)
const error = ref(false)
const imgError = ref(false)
const cantidad = ref(1)
const esFavorito = computed(() => moto.value && uiStore.esFavorito(moto.value._id))

function fmt(v) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v)
}

function toggleFav() {
  if (!moto.value) return
  uiStore.toggleFavorito(moto.value)
  uiStore.toast(esFavorito.value ? 'Eliminado de favoritos' : '❤️ Agregado a favoritos', esFavorito.value ? 'info' : 'success')
}

function cotizar() {
  cotStore.agregarAlCarrito(moto.value, cantidad.value)
  uiStore.success('🛒 Agregado a cotización')
  router.push('/cotizar')
}

onMounted(async () => {
  try {
    await motosStore.cargarMoto(route.params.id)
  } catch {
    error.value = true
  } finally {
    cargando.value = false
  }
})
</script>

<style scoped>
.detalle-page { min-height: 100vh; padding: calc(var(--navbar-height) + 32px) 0 60px; }
.container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.back-btn {
  background: none; border: none; color: var(--text-secondary);
  font-size: 0.9rem; cursor: pointer; margin-bottom: 28px;
  display: flex; align-items: center; gap: 6px; transition: var(--transition);
  font-family: var(--font-primary);
}
.back-btn:hover { color: var(--accent-blue-light); }
.detalle-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }

/* Imagen */
.detalle-img-wrap {
  position: relative;
  border-radius: var(--radius-xl); overflow: hidden;
  background: var(--bg-secondary); border: 1px solid var(--border);
  aspect-ratio: 4/3;
}
.promo-badge-lg {
  position: absolute; top: 16px; left: 16px; z-index: 10;
  background: linear-gradient(135deg, var(--accent-orange), #ea580c);
  color: #fff; padding: 6px 18px; border-radius: var(--radius-full);
  font-size: 0.88rem; font-weight: 700;
}
.detalle-img { width: 100%; height: 100%; object-fit: cover; }
.detalle-img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 8rem; }

/* Info */
.detalle-info { display: flex; flex-direction: column; gap: 16px; }
.detalle-meta { display: flex; flex-wrap: wrap; gap: 6px; }
.detalle-titulo { font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 800; line-height: 1.2; }
.detalle-sub { color: var(--text-muted); font-size: 0.95rem; }
.detalle-precio { display: flex; align-items: center; gap: 12px; }
.precio-viejo { font-size: 1rem; color: var(--text-muted); text-decoration: line-through; }
.precio-actual { font-size: 2rem; font-weight: 800; color: var(--accent-blue-light); font-family: var(--font-display); }
.detalle-desc { color: var(--text-secondary); line-height: 1.7; font-size: 0.95rem; }

/* Stock */
.stock-info {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px; border-radius: var(--radius);
  background: var(--success-bg); border: 1px solid rgba(16,185,129,0.3);
  color: var(--success); font-size: 0.88rem; font-weight: 500;
}
.stock-info.stock-low { background: var(--warning-bg); border-color: rgba(245,158,11,0.3); color: var(--warning); }
.stock-info.stock-none { background: var(--danger-bg); border-color: rgba(239,68,68,0.3); color: var(--danger); }

/* Cantidad */
.cantidad-wrap { display: flex; flex-direction: column; gap: 8px; }
.cantidad-control { display: flex; align-items: center; gap: 0; }
.qty-btn {
  width: 36px; height: 36px;
  background: var(--bg-card); border: 1px solid var(--border);
  color: var(--text-primary); cursor: pointer; font-size: 1.2rem;
  display: flex; align-items: center; justify-content: center;
  transition: var(--transition);
}
.qty-btn:first-child { border-radius: var(--radius) 0 0 var(--radius); }
.qty-btn:last-child  { border-radius: 0 var(--radius) var(--radius) 0; }
.qty-btn:hover { background: var(--bg-card-hover); color: var(--accent-blue-light); }
.qty-val { width: 48px; height: 36px; display: flex; align-items: center; justify-content: center; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); font-weight: 600; }

/* Acciones */
.detalle-actions { display: flex; gap: 10px; }
.fav-action { font-size: 1.3rem; width: 52px; padding: 0; justify-content: center; }
.fav-action.active { border-color: #f43f5e; color: #f43f5e; }

/* Specs */
.specs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--border); border-radius: var(--radius); overflow: hidden; border: 1px solid var(--border); }
.spec-item { padding: 12px 14px; background: var(--bg-secondary); display: flex; flex-direction: column; gap: 2px; }
.spec-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); }
.spec-val { font-size: 0.9rem; font-weight: 600; }

.error-state { text-align: center; padding: 80px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.error-state span { font-size: 3rem; }

@media (max-width: 800px) {
  .detalle-grid { grid-template-columns: 1fr; gap: 24px; }
}
</style>
