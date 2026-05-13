<template>
  <main class="catalogo-page">
    <div class="page-hero">
      <div class="container">
        <h1>Catálogo de Motos</h1>
        <p>Explora nuestra selección completa de motocicletas</p>
      </div>
    </div>

    <div class="container catalogo-layout">
      <!-- ── Sidebar de filtros ──────────────────────────────────────────── -->
      <aside class="filters-sidebar" :class="{ open: filtrosAbiertos }">
        <div class="sidebar-header">
          <h3>🔍 Filtros</h3>
          <button class="btn btn-ghost btn-sm" @click="resetFiltros">Limpiar</button>
        </div>

        <!-- Búsqueda -->
        <div class="form-group">
          <label class="form-label">Buscar</label>
          <div class="search-wrap">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input v-model="filtros.busqueda" type="text" placeholder="Nombre, marca, modelo..." class="input" style="padding-left:38px;" @input="aplicarFiltros" />
          </div>
        </div>

        <!-- Marca -->
        <div class="form-group">
          <label class="form-label">Marca</label>
          <select v-model="filtros.marca" class="input" @change="aplicarFiltros">
            <option value="">Todas las marcas</option>
            <option v-for="m in motosStore.marcasUnicas" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>

        <!-- Tipo -->
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select v-model="filtros.tipo" class="input" @change="aplicarFiltros">
            <option value="">Todos los tipos</option>
            <option v-for="t in motosStore.tiposUnicos" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>

        <!-- Precio -->
        <div class="form-group">
          <label class="form-label">Precio mín (COP)</label>
          <input v-model="filtros.precioMin" type="number" placeholder="0" class="input" @input="aplicarFiltros" />
        </div>
        <div class="form-group">
          <label class="form-label">Precio máx (COP)</label>
          <input v-model="filtros.precioMax" type="number" placeholder="Sin límite" class="input" @input="aplicarFiltros" />
        </div>

        <!-- Solo promociones -->
        <label class="toggle-label">
          <div class="toggle-wrap">
            <input type="checkbox" v-model="filtros.enPromocion" @change="aplicarFiltros" />
            <div class="toggle-track"><div class="toggle-thumb" /></div>
          </div>
          Solo en promoción 🔥
        </label>

        <button class="btn btn-primary" style="width:100%; margin-top:8px;" @click="aplicarFiltros">
          Aplicar filtros
        </button>
      </aside>

      <!-- ── Grid de motos ───────────────────────────────────────────────── -->
      <div class="catalogo-content">
        <!-- Top bar -->
        <div class="catalogo-topbar">
          <p class="results-count">
            <template v-if="!motosStore.cargando">
              <strong>{{ motosStore.motos.length }}</strong> motos encontradas
            </template>
          </p>
          <div class="topbar-right">
            <!-- Toggle filtros mobile -->
            <button class="btn btn-ghost btn-sm filter-toggle" @click="filtrosAbiertos = !filtrosAbiertos">
              ⚙️ Filtros
            </button>
            <!-- Orden -->
            <select v-model="orden" class="input" style="width:auto;" @change="ordenarMotos">
              <option value="reciente">Más recientes</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">A-Z</option>
            </select>
          </div>
        </div>

        <!-- Loading skeleton -->
        <div v-if="motosStore.cargando" class="motos-grid">
          <div v-for="i in 9" :key="i" class="card skeleton-card">
            <div class="skeleton" style="height:200px; border-radius:12px 12px 0 0;" />
            <div style="padding:16px; display:flex; flex-direction:column; gap:10px;">
              <div class="skeleton" style="height:14px; width:60%;" />
              <div class="skeleton" style="height:18px; width:80%;" />
              <div class="skeleton" style="height:36px; margin-top:8px;" />
            </div>
          </div>
        </div>

        <!-- Sin resultados -->
        <div v-else-if="motosStore.motos.length === 0" class="no-results">
          <span>🔍</span>
          <h3>Sin resultados</h3>
          <p>Intenta con otros filtros de búsqueda</p>
          <button class="btn btn-outline" @click="resetFiltros">Limpiar filtros</button>
        </div>

        <!-- Grid -->
        <div v-else class="motos-grid">
          <MotoCard v-for="moto in motosOrdenadas" :key="moto._id" :moto="moto" />
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import MotoCard from '@/components/MotoCard.vue'
import { useMotosStore } from '@/stores/motosStore.js'

const motosStore = useMotosStore()
const filtrosAbiertos = ref(false)
const orden = ref('reciente')

const filtros = ref({ busqueda: '', marca: '', tipo: '', precioMin: '', precioMax: '', enPromocion: false })

// Debounce simple
let debounceTimer = null
function aplicarFiltros() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    motosStore.cargarMotos(filtros.value)
  }, 400)
}

function resetFiltros() {
  filtros.value = { busqueda: '', marca: '', tipo: '', precioMin: '', precioMax: '', enPromocion: false }
  motosStore.cargarMotos()
}

const motosOrdenadas = computed(() => {
  const arr = [...motosStore.motos]
  switch (orden.value) {
    case 'precio-asc':  return arr.sort((a,b) => a.precio - b.precio)
    case 'precio-desc': return arr.sort((a,b) => b.precio - a.precio)
    case 'nombre':      return arr.sort((a,b) => a.nombre.localeCompare(b.nombre))
    default:            return arr
  }
})

function ordenarMotos() { /* computed se recalcula automáticamente */ }

onMounted(() => motosStore.cargarMotos())
</script>

<style scoped>
.catalogo-page { min-height: 100vh; padding-top: var(--navbar-height); }

.page-hero {
  background: linear-gradient(135deg, rgba(29,78,216,0.15) 0%, transparent 60%);
  border-bottom: 1px solid var(--border);
  padding: 48px 0 36px;
}
.page-hero h1 { font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800; margin-bottom: 8px; }
.page-hero p { color: var(--text-secondary); }

.container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }

.catalogo-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  padding: 32px 24px;
  align-items: start;
}

/* Sidebar */
.filters-sidebar {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex; flex-direction: column; gap: 16px;
  position: sticky; top: calc(var(--navbar-height) + 16px);
}
.sidebar-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.sidebar-header h3 { font-size: 1rem; font-weight: 700; }

.search-wrap { position: relative; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }

/* Toggle */
.toggle-label {
  display: flex; align-items: center; gap: 10px;
  font-size: 0.88rem; color: var(--text-secondary);
  cursor: pointer;
}
.toggle-wrap { position: relative; }
.toggle-wrap input { display: none; }
.toggle-track {
  width: 40px; height: 22px; border-radius: 11px;
  background: var(--border); transition: var(--transition); position: relative;
}
.toggle-thumb {
  width: 16px; height: 16px; border-radius: 50%;
  background: #fff; position: absolute; top: 3px; left: 3px;
  transition: var(--transition);
}
.toggle-wrap input:checked ~ .toggle-track { background: var(--accent-blue); }
.toggle-wrap input:checked ~ .toggle-track .toggle-thumb { left: 21px; }

/* Content */
.catalogo-content { min-width: 0; }
.catalogo-topbar {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 20px; flex-wrap: wrap; gap: 10px;
}
.results-count { font-size: 0.9rem; color: var(--text-secondary); }
.results-count strong { color: var(--text-primary); }
.topbar-right { display: flex; align-items: center; gap: 10px; }
.filter-toggle { display: none; }

.no-results { text-align: center; padding: 80px 20px; }
.no-results span { font-size: 3rem; display: block; margin-bottom: 16px; }
.no-results h3 { font-size: 1.2rem; margin-bottom: 8px; }
.no-results p { color: var(--text-muted); margin-bottom: 20px; }

.skeleton-card { overflow: hidden; }

@media (max-width: 900px) {
  .catalogo-layout { grid-template-columns: 1fr; }
  .filter-toggle { display: flex; }
  .filters-sidebar {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    z-index: 1100; overflow-y: auto;
    border-radius: 0;
    transform: translateX(-100%);
    transition: var(--transition-slow);
    top: var(--navbar-height);
    padding-top: 24px;
  }
  .filters-sidebar.open { transform: translateX(0); }
}
</style>
