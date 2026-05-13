import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
    favoritos: JSON.parse(localStorage.getItem('mk_favoritos') || '[]'),
    chatbotAbierto: false,
  }),

  actions: {
    // ── Toasts ────────────────────────────────────────────────────────────────
    toast(mensaje, tipo = 'info', duracion = 3500) {
      const id = Date.now() + Math.random()
      this.toasts.push({ id, mensaje, tipo })
      setTimeout(() => this.removeToast(id), duracion)
    },
    success(msg) { this.toast(msg, 'success') },
    error(msg)   { this.toast(msg, 'error') },
    warning(msg) { this.toast(msg, 'warning') },
    info(msg)    { this.toast(msg, 'info') },

    removeToast(id) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },

    // ── Favoritos ────────────────────────────────────────────────────────────
    toggleFavorito(moto) {
      const idx = this.favoritos.findIndex((f) => f._id === moto._id)
      if (idx !== -1) {
        this.favoritos.splice(idx, 1)
      } else {
        this.favoritos.push(moto)
      }
      localStorage.setItem('mk_favoritos', JSON.stringify(this.favoritos))
    },

    esFavorito(motoId) {
      return this.favoritos.some((f) => f._id === motoId)
    },

    // ── Chatbot ──────────────────────────────────────────────────────────────
    toggleChatbot() {
      this.chatbotAbierto = !this.chatbotAbierto
    },
  },
})
