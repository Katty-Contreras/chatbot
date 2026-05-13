import { defineStore } from 'pinia'

const STORAGE_KEY = 'mk_cotizaciones'

function cargarCotizacionesLocales() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

function guardarCotizacionesLocales(cotizaciones) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cotizaciones))
}

function generarReferencia() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let ref = 'MK-'
  for (let i = 0; i < 8; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return ref
}

export const useCotizacionesStore = defineStore('cotizaciones', {
  state: () => ({
    cotizaciones: [],
    cotizacionActual: null,
    carrito: [],
    cargando: false,
    error: null,
    stats: null,
  }),

  getters: {
    totalCarrito: (state) =>
      state.carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0),

    cantidadItemsCarrito: (state) =>
      state.carrito.reduce((sum, item) => sum + item.cantidad, 0),

    carritoVacio: (state) => state.carrito.length === 0,
  },

  actions: {
    // ── Carrito ──────────────────────────────────────────────────────────────
    agregarAlCarrito(moto, cantidad = 1) {
      const existente = this.carrito.find((i) => i.motoId === moto._id)
      if (existente) {
        existente.cantidad += cantidad
      } else {
        this.carrito.push({
          motoId: moto._id,
          nombre: moto.nombre,
          marca: moto.marca,
          modelo: moto.modelo,
          imagen: moto.imagen,
          precio: moto.precio,
          cantidad,
          subtotal: moto.precio * cantidad,
        })
      }
    },

    quitarDelCarrito(motoId) {
      this.carrito = this.carrito.filter((i) => i.motoId !== motoId)
    },

    actualizarCantidad(motoId, cantidad) {
      const item = this.carrito.find((i) => i.motoId === motoId)
      if (item) {
        item.cantidad = cantidad
        item.subtotal = item.precio * cantidad
      }
    },

    limpiarCarrito() {
      this.carrito = []
    },

    // ── Cotizaciones (localStorage) ──────────────────────────────────────────
    async cargarCotizaciones() {
      this.cargando = true
      try {
        this.cotizaciones = cargarCotizacionesLocales()
      } catch (e) {
        this.error = e.message
      } finally {
        this.cargando = false
      }
    },

    async crearCotizacion(datosCliente) {
      const nueva = {
        _id: 'cot_' + Date.now(),
        numeroReferencia: generarReferencia(),
        clienteNombre: datosCliente.nombre,
        clienteEmail: datosCliente.email,
        clienteTelefono: datosCliente.telefono || '',
        notas: datosCliente.notas || '',
        items: this.carrito.map((i) => ({
          motoId: i.motoId,
          nombre: i.nombre,
          marca: i.marca,
          modelo: i.modelo,
          imagen: i.imagen || '',
          precio: i.precio,
          cantidad: i.cantidad,
          subtotal: i.precio * i.cantidad,
        })),
        total: this.totalCarrito,
        estado: 'pendiente',
        createdAt: new Date().toISOString(),
      }

      const todas = cargarCotizacionesLocales()
      todas.unshift(nueva)
      guardarCotizacionesLocales(todas)
      this.cotizaciones = todas
      this.limpiarCarrito()
      return nueva
    },

    async actualizarEstado(id, estado) {
      const todas = cargarCotizacionesLocales()
      const idx = todas.findIndex((c) => c._id === id)
      if (idx !== -1) {
        todas[idx] = { ...todas[idx], estado }
        guardarCotizacionesLocales(todas)
        this.cotizaciones = todas
        return todas[idx]
      }
    },

    async eliminarCotizacion(id) {
      const todas = cargarCotizacionesLocales().filter((c) => c._id !== id)
      guardarCotizacionesLocales(todas)
      this.cotizaciones = todas
    },

    async cargarStats() {
      const todas = cargarCotizacionesLocales()
      const totalVentas = todas
        .filter((c) => c.estado === 'completada')
        .reduce((sum, c) => sum + c.total, 0)

      this.stats = {
        total: todas.length,
        pendientes: todas.filter((c) => c.estado === 'pendiente').length,
        aprobadas: todas.filter((c) => c.estado === 'aprobada').length,
        completadas: todas.filter((c) => c.estado === 'completada').length,
        totalVentas,
      }
      return this.stats
    },
  },
})
