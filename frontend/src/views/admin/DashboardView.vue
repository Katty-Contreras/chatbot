<template>
  <div class="dashboard">
    <!-- KPI Cards -->
    <div class="kpi-grid">
      <div class="kpi-card" v-for="kpi in kpis" :key="kpi.label" :style="{ '--kpi-color': kpi.color }">
        <div class="kpi-icon">{{ kpi.icon }}</div>
        <div class="kpi-data">
          <span class="kpi-value">{{ kpi.value }}</span>
          <span class="kpi-label">{{ kpi.label }}</span>
        </div>
        <div class="kpi-glow" />
      </div>
    </div>

    <div class="dash-grid">
      <!-- Motos por marca -->
      <div class="panel">
        <h3 class="panel-title">🏍️ Inventario por Marca</h3>
        <div v-if="cargando" class="loading-rows">
          <div v-for="i in 5" :key="i" class="skeleton" style="height:40px;" />
        </div>
        <div v-else class="brand-list">
          <div v-for="b in (motoStats?.porMarca || [])" :key="b._id" class="brand-row">
            <span class="brand-name">{{ b._id || 'Sin marca' }}</span>
            <div class="brand-bar-wrap">
              <div class="brand-bar" :style="{ width: getBrandPct(b.cantidad) + '%' }" />
            </div>
            <span class="brand-count">{{ b.cantidad }}</span>
          </div>
          <p v-if="!motoStats?.porMarca?.length" class="empty-text">Sin datos</p>
        </div>
      </div>

      <!-- Últimas cotizaciones -->
      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">📋 Últimas Cotizaciones</h3>
          <RouterLink to="/admin/cotizaciones" class="btn btn-ghost btn-sm">Ver todas</RouterLink>
        </div>
        <div v-if="cargando" class="loading-rows">
          <div v-for="i in 4" :key="i" class="skeleton" style="height:56px;" />
        </div>
        <div v-else class="recent-cots">
          <div v-for="cot in ultimasCotizaciones" :key="cot._id" class="cot-row">
            <div class="cot-info">
              <p class="cot-nombre">{{ cot.clienteNombre }}</p>
              <p class="cot-email">{{ cot.clienteEmail }}</p>
            </div>
            <div style="text-align:right;">
              <p class="cot-total">{{ fmt(cot.total) }}</p>
              <span class="badge" :class="estadoBadge(cot.estado)">{{ cot.estado }}</span>
            </div>
          </div>
          <p v-if="!ultimasCotizaciones.length" class="empty-text">Sin cotizaciones aún</p>
        </div>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="quick-actions">
      <h3 style="margin-bottom:16px; font-size:1rem; font-weight:700;">⚡ Acciones Rápidas</h3>
      <div class="actions-row">
        <RouterLink to="/admin/inventario" class="quick-btn">
          <span>➕</span> Agregar Moto
        </RouterLink>
        <RouterLink to="/admin/cotizaciones" class="quick-btn">
          <span>📋</span> Ver Cotizaciones
        </RouterLink>
        <RouterLink to="/catalogo" target="_blank" class="quick-btn">
          <span>👁️</span> Ver Tienda
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useMotosStore } from '@/stores/motosStore.js'
import { useCotizacionesStore } from '@/stores/cotizacionesStore.js'

const motosStore = useMotosStore()
const cotStore = useCotizacionesStore()
const cargando = ref(true)
const motoStats = ref(null)
const cotStats = ref(null)

function fmt(v) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v)
}

const kpis = computed(() => [
  { icon: '🏍️', label: 'Total Motos', value: motoStats.value?.total ?? '—', color: '#3b82f6' },
  { icon: '✅', label: 'Activas', value: motoStats.value?.activas ?? '—', color: '#10b981' },
  { icon: '📋', label: 'Cotizaciones', value: cotStats.value?.total ?? '—', color: '#f97316' },
  { icon: '💰', label: 'Total Ventas', value: cotStats.value?.totalVentas ? fmt(cotStats.value.totalVentas) : '—', color: '#8b5cf6' },
])

const ultimasCotizaciones = computed(() => cotStore.cotizaciones.slice(0, 5))

function getBrandPct(count) {
  const max = motoStats.value?.porMarca?.[0]?.cantidad || 1
  return Math.round((count / max) * 100)
}
function estadoBadge(estado) {
  return { pendiente:'badge-orange', aprobada:'badge-blue', completada:'badge-green', rechazada:'badge-red' }[estado] || 'badge-gray'
}

onMounted(async () => {
  try {
    const [ms, cs] = await Promise.all([motosStore.cargarStats(), cotStore.cargarStats()])
    motoStats.value = motosStore.stats
    cotStats.value = cotStore.stats
    await cotStore.cargarCotizaciones()
  } finally {
    cargando.value = false
  }
})
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 24px; }

/* KPI */
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.kpi-card {
  position: relative; overflow: hidden;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-lg); padding: 20px;
  display: flex; align-items: center; gap: 14px;
  transition: var(--transition-slow);
}
.kpi-card:hover { border-color: var(--kpi-color, var(--border-blue)); transform: translateY(-2px); }
.kpi-glow {
  position: absolute; top: -20px; right: -20px;
  width: 100px; height: 100px; border-radius: 50%;
  background: var(--kpi-color, var(--accent-blue));
  opacity: 0.08; pointer-events: none;
}
.kpi-icon { font-size: 2rem; flex-shrink: 0; }
.kpi-data { display: flex; flex-direction: column; }
.kpi-value { font-size: 1.5rem; font-weight: 800; font-family: var(--font-display); color: var(--text-primary); }
.kpi-label { font-size: 0.78rem; color: var(--text-muted); margin-top: 2px; }

/* Dash grid */
.dash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

.panel {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-lg); padding: 20px;
  display: flex; flex-direction: column; gap: 16px;
}
.panel-title { font-size: 0.95rem; font-weight: 700; }
.panel-header { display: flex; align-items: center; justify-content: space-between; }

/* Brand list */
.brand-list { display: flex; flex-direction: column; gap: 10px; }
.brand-row { display: flex; align-items: center; gap: 10px; }
.brand-name { width: 100px; font-size: 0.82rem; color: var(--text-secondary); flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.brand-bar-wrap { flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
.brand-bar { height: 100%; background: linear-gradient(to right, var(--accent-blue), var(--accent-blue-light)); border-radius: 3px; transition: var(--transition-slow); }
.brand-count { font-size: 0.82rem; font-weight: 600; color: var(--text-primary); width: 24px; text-align: right; }

/* Cotizaciones */
.recent-cots { display: flex; flex-direction: column; gap: 8px; }
.cot-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px; border-radius: var(--radius);
  background: var(--bg-secondary); border: 1px solid var(--border);
  transition: var(--transition);
}
.cot-row:hover { border-color: var(--border-blue); }
.cot-nombre { font-size: 0.88rem; font-weight: 600; }
.cot-email { font-size: 0.75rem; color: var(--text-muted); }
.cot-total { font-size: 0.9rem; font-weight: 700; color: var(--accent-blue-light); }

/* Loading */
.loading-rows { display: flex; flex-direction: column; gap: 8px; }
.empty-text { text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 20px 0; }

/* Quick actions */
.quick-actions { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; }
.actions-row { display: flex; gap: 12px; flex-wrap: wrap; }
.quick-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 20px; border-radius: var(--radius);
  background: var(--bg-secondary); border: 1px solid var(--border);
  color: var(--text-secondary); font-size: 0.88rem; font-weight: 500;
  text-decoration: none; transition: var(--transition);
}
.quick-btn:hover { border-color: var(--border-blue); color: var(--accent-blue-light); background: rgba(59,130,246,0.05); }

@media (max-width: 900px) { .kpi-grid { grid-template-columns: 1fr 1fr; } .dash-grid { grid-template-columns: 1fr; } }
@media (max-width: 500px) { .kpi-grid { grid-template-columns: 1fr; } }
</style>
