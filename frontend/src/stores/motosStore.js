import { defineStore } from 'pinia'
import motosData from '@/data/motos.json'

// Cargamos las motos desde localStorage (para que el admin pueda editarlas)
// y si no existen, usamos el JSON local como base
function cargarMotosLocales() {
  try {
    const stored = localStorage.getItem('mk_motos')
    if (stored) return JSON.parse(stored)
  } catch {}
  return motosData
}

function guardarMotosLocales(motos) {
  localStorage.setItem('mk_motos', JSON.stringify(motos))
}

export const useMotosStore = defineStore('motos', {
  state: () => ({
    motos: [],
    motoActual: null,
    cargando: false,
    error: null,
    filtros: {
      busqueda: '',
      marca: '',
      tipo: '',
      precioMin: '',
      precioMax: '',
      enPromocion: false,
    },
    stats: null,
  }),

  getters: {
    marcasUnicas: (state) => [...new Set(state.motos.map((m) => m.marca))].sort(),
    tiposUnicos:  (state) => [...new Set(state.motos.map((m) => m.tipo).filter(Boolean))].sort(),
    totalMotos:   (state) => state.motos.length,
    motosActivas: (state) => state.motos.filter((m) => m.estado === 'activo'),
    enPromocion:  (state) => state.motos.filter((m) => m.enPromocion),
  },

  actions: {
    async cargarMotos(filtros = {}) {
      this.cargando = true
      this.error = null
      try {
        let todas = cargarMotosLocales()

        // Filtrado client-side
        if (filtros.busqueda) {
          const q = filtros.busqueda.toLowerCase()
          todas = todas.filter(m =>
            m.nombre.toLowerCase().includes(q) ||
            m.marca.toLowerCase().includes(q) ||
            (m.modelo || '').toLowerCase().includes(q)
          )
        }
        if (filtros.marca) {
          todas = todas.filter(m => m.marca === filtros.marca)
        }
        if (filtros.tipo) {
          todas = todas.filter(m => m.tipo === filtros.tipo)
        }
        if (filtros.precioMin) {
          todas = todas.filter(m => m.precio >= Number(filtros.precioMin))
        }
        if (filtros.precioMax) {
          todas = todas.filter(m => m.precio <= Number(filtros.precioMax))
        }
        if (filtros.enPromocion) {
          todas = todas.filter(m => m.enPromocion)
        }

        this.motos = todas
      } catch (e) {
        this.error = e.message
      } finally {
        this.cargando = false
      }
    },

    async cargarMoto(id) {
      this.cargando = true
      this.error = null
      try {
        const todas = cargarMotosLocales()
        const moto = todas.find(m => m._id === id)
        if (!moto) throw new Error('Moto no encontrada')
        this.motoActual = moto
      } catch (e) {
        this.error = e.message
        throw e
      } finally {
        this.cargando = false
      }
    },

    async crearMoto(data) {
      const todas = cargarMotosLocales()
      const nueva = {
        ...data,
        _id: 'moto_' + Date.now(),
        createdAt: new Date().toISOString(),
      }
      todas.unshift(nueva)
      guardarMotosLocales(todas)
      this.motos = todas
      return nueva
    },

    async actualizarMoto(id, data) {
      const todas = cargarMotosLocales()
      const idx = todas.findIndex(m => m._id === id)
      if (idx !== -1) {
        todas[idx] = { ...todas[idx], ...data }
        guardarMotosLocales(todas)
        this.motos = todas
        return todas[idx]
      }
      throw new Error('Moto no encontrada')
    },

    async eliminarMoto(id) {
      const todas = cargarMotosLocales()
      const filtradas = todas.filter(m => m._id !== id)
      guardarMotosLocales(filtradas)
      this.motos = filtradas
    },

    async cargarStats() {
      const todas = cargarMotosLocales()
      const porMarca = Object.entries(
        todas.reduce((acc, m) => {
          acc[m.marca] = (acc[m.marca] || 0) + 1
          return acc
        }, {})
      )
        .map(([_id, cantidad]) => ({ _id, cantidad }))
        .sort((a, b) => b.cantidad - a.cantidad)

      this.stats = {
        total: todas.length,
        activas: todas.filter(m => m.estado === 'activo').length,
        enPromocion: todas.filter(m => m.enPromocion).length,
        porMarca,
      }
      return this.stats
    },

    setFiltros(filtros) {
      this.filtros = { ...this.filtros, ...filtros }
    },

    resetFiltros() {
      this.filtros = { busqueda: '', marca: '', tipo: '', precioMin: '', precioMax: '', enPromocion: false }
    },
  },
})
