<template>
  <div class="moto-card" @mouseenter="hovered = true" @mouseleave="hovered = false">
    <!-- Badge Promo -->
    <div v-if="moto.enPromocion" class="promo-badge">
      🔥 {{ moto.descuento }}% OFF
    </div>

    <!-- Favorito -->
    <button class="fav-btn" @click.prevent="toggleFav" :class="{ active: esFavorito }">
      <svg width="18" height="18" viewBox="0 0 24 24" :fill="esFavorito ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    </button>

    <!-- Imagen -->
    <RouterLink :to="`/moto/${moto._id}`" class="card-img-link">
      <div class="card-img-wrap">
        <img
          v-if="moto.imagen && !imgError"
          :src="moto.imagen"
          :alt="moto.nombre"
          class="card-img"
          @error="imgError = true"
        />
        <div v-else class="card-img-placeholder">
          <span>🏍️</span>
        </div>
        <!-- Glow overlay on hover -->
        <div class="card-img-overlay" />
      </div>
    </RouterLink>

    <!-- Info -->
    <div class="card-body">
      <!-- Estado y tipo -->
      <div class="card-meta">
        <span class="badge" :class="estadoBadge">{{ moto.estado }}</span>
        <span v-if="moto.tipo" class="badge badge-gray">{{ moto.tipo }}</span>
        <span v-if="moto.cilindrada" class="badge badge-blue">{{ moto.cilindrada }}cc</span>
      </div>

      <!-- Nombre -->
      <RouterLink :to="`/moto/${moto._id}`">
        <h3 class="card-title">{{ moto.nombre }}</h3>
        <p class="card-sub">{{ moto.marca }} · {{ moto.modelo }}</p>
      </RouterLink>

      <!-- Precio -->
      <div class="card-price">
        <span v-if="moto.enPromocion && moto.precioAnterior" class="price-old">
          {{ formatPrecio(moto.precioAnterior) }}
        </span>
        <span class="price-current">{{ formatPrecio(moto.precio) }}</span>
      </div>

      <!-- Stock -->
      <div class="card-stock">
        <div class="stock-bar">
          <div class="stock-fill" :style="{ width: stockPct + '%', background: stockColor }" />
        </div>
        <span class="stock-label" :style="{ color: stockColor }">
          {{ moto.stock > 0 ? `${moto.stock} disponibles` : 'Sin stock' }}
        </span>
      </div>

      <!-- Acciones -->
      <div class="card-actions">
        <RouterLink :to="`/moto/${moto._id}`" class="btn btn-sm btn-outline" style="flex:1; justify-content:center">
          Ver detalles
        </RouterLink>
        <button
          class="btn btn-sm btn-orange"
          style="flex:1; justify-content:center"
          :disabled="moto.stock === 0"
          @click="cotizar"
        >
          Cotizar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useUiStore } from '@/stores/uiStore.js'
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'

const props = defineProps({ moto: { type: Object, required: true } })

const uiStore = useUiStore()
const cotStore = useCotizacionesStore()
const router = useRouter()

const hovered = ref(false)
const imgError = ref(false)

const esFavorito = computed(() => uiStore.esFavorito(props.moto._id))

const estadoBadge = computed(() => ({
  'badge-green': props.moto.estado === 'activo',
  'badge-red':   props.moto.estado === 'agotado',
  'badge-gray':  props.moto.estado === 'descontinuado',
}))

const stockPct = computed(() => Math.min((props.moto.stock / 20) * 100, 100))
const stockColor = computed(() => {
  if (props.moto.stock === 0) return 'var(--danger)'
  if (props.moto.stock <= 3)  return 'var(--warning)'
  return 'var(--success)'
})

function formatPrecio(val) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val)
}

function toggleFav() {
  uiStore.toggleFavorito(props.moto)
  uiStore.toast(
    esFavorito.value ? 'Eliminado de favoritos' : '❤️ Agregado a favoritos',
    esFavorito.value ? 'info' : 'success'
  )
}

function cotizar() {
  cotStore.agregarAlCarrito(props.moto)
  uiStore.success(`🛒 ${props.moto.nombre} agregado a cotización`)
  router.push('/cotizar')
}
</script>

<style scoped>
.moto-card {
  position: relative;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: var(--transition-slow);
  display: flex;
  flex-direction: column;
}
.moto-card:hover {
  border-color: var(--border-blue);
  box-shadow: var(--shadow-blue), 0 20px 60px rgba(0,0,0,0.5);
  transform: translateY(-4px);
}

/* Promo badge */
.promo-badge {
  position: absolute;
  top: 12px; left: 12px;
  z-index: 10;
  background: linear-gradient(135deg, var(--accent-orange), #ea580c);
  color: #fff;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  box-shadow: 0 4px 12px var(--accent-orange-glow);
}

/* Favorito */
.fav-btn {
  position: absolute;
  top: 12px; right: 12px;
  z-index: 10;
  width: 36px; height: 36px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(8px);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: var(--transition);
}
.fav-btn:hover { color: #f43f5e; border-color: #f43f5e; background: rgba(244,63,94,0.1); }
.fav-btn.active { color: #f43f5e; border-color: #f43f5e; }

/* Imagen */
.card-img-link { display: block; }
.card-img-wrap {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: var(--bg-secondary);
}
.card-img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: var(--transition-slow);
}
.moto-card:hover .card-img { transform: scale(1.05); }

.card-img-placeholder {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  font-size: 5rem;
  background: linear-gradient(135deg, var(--bg-secondary), rgba(59,130,246,0.05));
}
.card-img-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(5,5,16,0.8) 0%, transparent 50%);
  opacity: 0;
  transition: var(--transition);
}
.moto-card:hover .card-img-overlay { opacity: 1; }

/* Body */
.card-body { padding: 16px; display: flex; flex-direction: column; gap: 10px; flex: 1; }

.card-meta { display: flex; flex-wrap: wrap; gap: 6px; }

.card-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
  transition: var(--transition);
}
.moto-card:hover .card-title { color: var(--accent-blue-light); }
.card-sub { font-size: 0.82rem; color: var(--text-muted); margin-top: 2px; }

.card-price { display: flex; align-items: center; gap: 8px; }
.price-old { font-size: 0.82rem; color: var(--text-muted); text-decoration: line-through; }
.price-current { font-size: 1.2rem; font-weight: 800; color: var(--accent-blue-light); font-family: var(--font-display); }

/* Stock */
.card-stock { display: flex; flex-direction: column; gap: 4px; }
.stock-bar {
  height: 4px; background: var(--border);
  border-radius: var(--radius-full); overflow: hidden;
}
.stock-fill { height: 100%; border-radius: var(--radius-full); transition: var(--transition-slow); }
.stock-label { font-size: 0.75rem; font-weight: 500; }

/* Actions */
.card-actions { display: flex; gap: 8px; margin-top: auto; }
</style>
