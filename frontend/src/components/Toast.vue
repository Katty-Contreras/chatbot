<template>
  <!-- Toast container -->
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast" tag="div" style="display:flex;flex-direction:column;gap:10px;">
        <div
          v-for="toast in uiStore.toasts"
          :key="toast.id"
          class="toast"
          :class="`toast-${toast.tipo}`"
          @click="uiStore.removeToast(toast.id)"
        >
          <span class="toast-icon">{{ icons[toast.tipo] }}</span>
          <span class="toast-msg">{{ toast.mensaje }}</span>
          <button class="toast-close">✕</button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useUiStore } from '@/stores/uiStore.js'
const uiStore = useUiStore()
const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: calc(var(--navbar-height) + 16px);
  right: 20px;
  z-index: 9999;
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: var(--radius);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border);
  font-size: 0.88rem;
  font-weight: 500;
  min-width: 280px;
  max-width: 400px;
  cursor: pointer;
  pointer-events: all;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  transition: var(--transition);
}
.toast:hover { transform: translateX(-4px); }
.toast-success { background: rgba(16,185,129,0.15); border-color: rgba(16,185,129,0.3); color: #6ee7b7; }
.toast-error   { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.3); color: #fca5a5; }
.toast-warning { background: rgba(245,158,11,0.15); border-color: rgba(245,158,11,0.3); color: #fcd34d; }
.toast-info    { background: rgba(59,130,246,0.15); border-color: rgba(59,130,246,0.3); color: var(--accent-blue-light); }
.toast-icon { font-size: 1rem; flex-shrink: 0; }
.toast-msg { flex: 1; line-height: 1.3; }
.toast-close { background: none; border: none; color: inherit; cursor: pointer; opacity: 0.6; font-size: 0.8rem; }
.toast-close:hover { opacity: 1; }

/* Animación de toasts */
.toast-enter-active { animation: slideInRight 0.3s cubic-bezier(0.4,0,0.2,1); }
.toast-leave-active { animation: slideOutRight 0.25s cubic-bezier(0.4,0,0.2,1); }
@keyframes slideInRight { from { opacity:0; transform:translateX(100%); } to { opacity:1; transform:translateX(0); } }
@keyframes slideOutRight { from { opacity:1; transform:translateX(0); } to { opacity:0; transform:translateX(100%); } }
</style>
