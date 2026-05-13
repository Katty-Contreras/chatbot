<template>
  <main>
    <!-- ── HERO ────────────────────────────────────────────────────────────── -->
    <section class="hero">
      <div class="hero-bg">
        <div class="hero-orb orb-1" />
        <div class="hero-orb orb-2" />
        <div class="hero-orb orb-3" />
      </div>
      <div class="hero-content">
        <div class="hero-badge">
          <span class="badge-dot" />
          Más de 200 motos disponibles
        </div>
        <h1 class="hero-title">
          Encuentra tu<br />
          <span class="gradient-text">Moto Perfecta</span>
        </h1>
        <p class="hero-sub">
          El mejor catálogo de motocicletas con los precios más competitivos.<br />
          Financiamiento disponible. ¡Tu próxima aventura comienza aquí!
        </p>
        <div class="hero-actions">
          <RouterLink to="/catalogo" class="btn btn-orange btn-lg">
            🏍️ Ver Catálogo
          </RouterLink>
          <RouterLink to="/cotizar" class="btn btn-outline btn-lg">
            💰 Cotizar Ahora
          </RouterLink>
        </div>
        <div class="hero-stats">
          <div class="stat" v-for="s in stats" :key="s.label">
            <span class="stat-value">{{ s.value }}</span>
            <span class="stat-label">{{ s.label }}</span>
          </div>
        </div>
      </div>
      <div class="hero-visual">
        <div class="hero-moto-wrap">
          <div class="hero-glow" />
          <div class="hero-moto-emoji">🏍️</div>
          <div class="hero-rings">
            <div class="ring ring-1" /><div class="ring ring-2" /><div class="ring ring-3" />
          </div>
        </div>
      </div>
    </section>

    <!-- ── MARCAS ─────────────────────────────────────────────────────────── -->
    <section class="marcas-section">
      <div class="container">
        <p class="marcas-label">Marcas disponibles</p>
        <div class="marcas-track">
          <div class="marcas-list">
            <span v-for="m in marcas" :key="m" class="marca-chip">{{ m }}</span>
            <!-- Duplicar para scroll infinito -->
            <span v-for="m in marcas" :key="m + '_dup'" class="marca-chip">{{ m }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ── MOTOS DESTACADAS ───────────────────────────────────────────────── -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="section-title">Motos Destacadas</h2>
            <p class="section-sub">Las favoritas de nuestros clientes</p>
          </div>
          <RouterLink to="/catalogo" class="btn btn-outline">Ver todas →</RouterLink>
        </div>

        <!-- Skeleton loading -->
        <div v-if="cargando" class="motos-grid">
          <div v-for="i in 6" :key="i" class="card skeleton-card">
            <div class="skeleton" style="height:200px; border-radius: 12px 12px 0 0;" />
            <div style="padding:16px; display:flex; flex-direction:column; gap:10px;">
              <div class="skeleton" style="height:14px; width:60%;" />
              <div class="skeleton" style="height:18px; width:80%;" />
              <div class="skeleton" style="height:14px; width:40%;" />
              <div class="skeleton" style="height:36px;" />
            </div>
          </div>
        </div>

        <div v-else-if="motosStore.motos.length === 0" class="empty-state">
          <span class="empty-icon">🏍️</span>
          <h3>Sin motos disponibles</h3>
          <p>El inventario está vacío. Conecta el backend y MongoDB.</p>
        </div>

        <div v-else class="motos-grid">
          <MotoCard v-for="moto in motosDestacadas" :key="moto._id" :moto="moto" />
        </div>
      </div>
    </section>

    <!-- ── EN PROMOCIÓN ──────────────────────────────────────────────────── -->
    <section v-if="motosStore.enPromocion.length > 0" class="section promo-section">
      <div class="container">
        <div class="promo-header">
          <h2>🔥 Ofertas Especiales</h2>
          <p>Por tiempo limitado — ¡No te las pierdas!</p>
        </div>
        <div class="motos-grid">
          <MotoCard v-for="moto in motosStore.enPromocion.slice(0, 3)" :key="moto._id" :moto="moto" />
        </div>
      </div>
    </section>

    <!-- ── POR QUÉ NOSOTROS ──────────────────────────────────────────────── -->
    <section class="section">
      <div class="container">
        <h2 class="section-title text-center">¿Por qué elegir MotoKati?</h2>
        <p class="section-sub text-center" style="margin-bottom:48px;">Más de 10 años llevando la mejor experiencia en motos</p>
        <div class="benefits-grid">
          <div class="benefit-card" v-for="b in beneficios" :key="b.titulo">
            <div class="benefit-icon">{{ b.icon }}</div>
            <h3>{{ b.titulo }}</h3>
            <p>{{ b.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA FINAL ──────────────────────────────────────────────────────── -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-card">
          <div class="cta-bg" />
          <h2>¿Listo para tu próxima aventura?</h2>
          <p>Cotiza tu moto ideal y recibe atención personalizada de nuestros asesores</p>
          <div class="cta-actions">
            <RouterLink to="/cotizar" class="btn btn-orange btn-lg">Cotizar ahora</RouterLink>
            <a href="https://wa.me/573001234567" target="_blank" class="btn btn-outline btn-lg">
              💬 WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer simple -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-brand">
            <span class="logo-icon">🏍️</span>
            <span>Moto<strong>Kati</strong></span>
          </div>
          <p class="footer-copy">© 2024 MotoKati. Todos los derechos reservados.</p>
          <div class="footer-links">
            <RouterLink to="/catalogo">Catálogo</RouterLink>
            <RouterLink to="/cotizar">Cotizar</RouterLink>
            <RouterLink to="/admin">Admin</RouterLink>
          </div>
        </div>
      </div>
    </footer>
  </main>
</template>

<script setup>
import { onMounted, computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import MotoCard from '@/components/MotoCard.vue'
import { useMotosStore } from '@/stores/motosStore.js'

const motosStore = useMotosStore()
const cargando = ref(true)

const motosDestacadas = computed(() => motosStore.motos.slice(0, 6))

const stats = [
  { value: '200+', label: 'Motos' },
  { value: '50+', label: 'Marcas' },
  { value: '10+', label: 'Años' },
  { value: '5K+', label: 'Clientes' },
]

const marcas = ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'KTM', 'BMW', 'Ducati', 'Harley-Davidson', 'Royal Enfield', 'AKT', 'Bajaj', 'Hero']

const beneficios = [
  { icon: '💰', titulo: 'Mejores Precios', desc: 'Precios competitivos y transparentes sin costos ocultos.' },
  { icon: '🔧', titulo: 'Servicio Técnico', desc: 'Taller especializado con técnicos certificados para tu moto.' },
  { icon: '📋', titulo: 'Financiamiento', desc: 'Planes de pago flexibles adaptados a tu presupuesto.' },
  { icon: '🚀', titulo: 'Entrega Rápida', desc: 'Recibe tu moto en el menor tiempo posible.' },
  { icon: '🛡️', titulo: 'Garantía', desc: 'Todas nuestras motos incluyen garantía de fábrica.' },
  { icon: '🤝', titulo: 'Asesoría Personalizada', desc: 'Te ayudamos a elegir la moto perfecta para ti.' },
]

onMounted(async () => {
  await motosStore.cargarMotos()
  cargando.value = false
})
</script>

<style scoped>
/* ── Hero ────────────────────────────────────────────────────────────────── */
.hero {
  min-height: 100vh;
  display: flex; align-items: center;
  padding: calc(var(--navbar-height) + 40px) 0 80px;
  position: relative; overflow: hidden;
  background: radial-gradient(ellipse at 30% 60%, rgba(59,130,246,0.1) 0%, transparent 60%),
              radial-gradient(ellipse at 70% 30%, rgba(249,115,22,0.07) 0%, transparent 60%),
              var(--bg-primary);
}
.hero-bg { position: absolute; inset: 0; pointer-events: none; }
.hero-orb {
  position: absolute; border-radius: 50%;
  filter: blur(80px); opacity: 0.15;
}
.orb-1 { width:500px; height:500px; background:var(--accent-blue); top:-100px; left:-100px; animation: float 8s ease-in-out infinite; }
.orb-2 { width:400px; height:400px; background:var(--accent-orange); bottom:-100px; right:100px; animation: float 10s ease-in-out infinite reverse; }
.orb-3 { width:300px; height:300px; background:var(--accent-blue-dark); top:50%; right:-50px; animation: float 6s ease-in-out infinite; }

.hero-content {
  max-width: 1280px; margin: 0 auto; padding: 0 24px;
  display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;
  width: 100%; position: relative; z-index: 1;
}
.hero-badge {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 16px; border-radius: var(--radius-full);
  border: 1px solid var(--border-blue);
  background: var(--info-bg);
  font-size: 0.82rem; color: var(--accent-blue-light);
  margin-bottom: 20px;
}
.badge-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--success); box-shadow: 0 0 8px var(--success);
  animation: pulse 2s infinite;
}
.hero-title {
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 900; line-height: 1.1; margin-bottom: 20px;
}
.gradient-text {
  background: linear-gradient(135deg, var(--accent-blue-light), var(--accent-orange));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-sub { font-size: 1.05rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 32px; }
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 48px; }
.hero-stats { display: flex; gap: 32px; }
.stat { display: flex; flex-direction: column; }
.stat-value { font-size: 1.6rem; font-weight: 800; font-family: var(--font-display); color: var(--accent-blue-light); }
.stat-label { font-size: 0.78rem; color: var(--text-muted); }

/* Visual hero */
.hero-visual { display: flex; align-items: center; justify-content: center; }
.hero-moto-wrap { position: relative; width: 380px; height: 380px; display: flex; align-items: center; justify-content: center; }
.hero-glow {
  position: absolute; width: 280px; height: 280px; border-radius: 50%;
  background: radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%);
  animation: pulse 3s ease-in-out infinite;
}
.hero-moto-emoji { font-size: 10rem; z-index: 2; animation: float 4s ease-in-out infinite; filter: drop-shadow(0 20px 40px rgba(59,130,246,0.3)); }
.hero-rings { position: absolute; inset: 0; }
.ring {
  position: absolute; border-radius: 50%;
  border: 1px solid rgba(59,130,246,0.2);
  top: 50%; left: 50%; transform: translate(-50%,-50%);
  animation: spin 20s linear infinite;
}
.ring-1 { width: 300px; height: 300px; }
.ring-2 { width: 360px; height: 360px; animation-direction: reverse; animation-duration: 25s; border-color: rgba(249,115,22,0.15); }
.ring-3 { width: 420px; height: 420px; animation-duration: 35s; }

/* Marcas */
.marcas-section { padding: 24px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); overflow: hidden; }
.marcas-label { text-align: center; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-muted); margin-bottom: 16px; }
.marcas-track { overflow: hidden; position: relative; }
.marcas-track::before, .marcas-track::after {
  content: ''; position: absolute; top: 0; bottom: 0; width: 80px; z-index: 1;
}
.marcas-track::before { left: 0; background: linear-gradient(to right, var(--bg-primary), transparent); }
.marcas-track::after  { right: 0; background: linear-gradient(to left, var(--bg-primary), transparent); }
.marcas-list {
  display: flex; gap: 16px; width: max-content;
  animation: marquee 30s linear infinite;
}
@keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.marca-chip {
  padding: 8px 20px; border-radius: var(--radius-full);
  background: var(--bg-card); border: 1px solid var(--border);
  font-size: 0.85rem; font-weight: 600; color: var(--text-secondary);
  white-space: nowrap; transition: var(--transition);
}

/* Secciones */
.container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.section { padding: 80px 0; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 36px; flex-wrap: wrap; gap: 16px; }
.section-title { font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 800; }
.section-sub { font-size: 0.95rem; color: var(--text-secondary); margin-top: 4px; }
.text-center { text-align: center; }
.skeleton-card { overflow: hidden; }

.empty-state { text-align: center; padding: 80px 20px; }
.empty-icon { font-size: 4rem; display: block; margin-bottom: 16px; }
.empty-state h3 { font-size: 1.3rem; color: var(--text-secondary); margin-bottom: 8px; }
.empty-state p { color: var(--text-muted); }

/* Promos */
.promo-section {
  background: radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.06) 0%, transparent 70%);
  border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
}
.promo-header { text-align: center; margin-bottom: 36px; }
.promo-header h2 { font-size: 2rem; font-weight: 800; }
.promo-header p { color: var(--text-secondary); margin-top: 6px; }

/* Benefits */
.benefits-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
.benefit-card {
  padding: 28px 24px; border-radius: var(--radius-lg);
  background: var(--bg-card); border: 1px solid var(--border);
  transition: var(--transition-slow); text-align: center;
}
.benefit-card:hover { border-color: var(--border-blue); transform: translateY(-4px); box-shadow: var(--shadow-blue); }
.benefit-icon { font-size: 2.5rem; margin-bottom: 16px; display: block; }
.benefit-card h3 { font-size: 1rem; font-weight: 700; margin-bottom: 8px; }
.benefit-card p { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }

/* CTA */
.cta-section { padding: 80px 0; }
.cta-card {
  position: relative; overflow: hidden;
  background: linear-gradient(135deg, rgba(29,78,216,0.2), rgba(249,115,22,0.1));
  border: 1px solid var(--border-blue);
  border-radius: var(--radius-xl); padding: 60px 40px; text-align: center;
}
.cta-bg {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at 50% 50%, rgba(59,130,246,0.15) 0%, transparent 70%);
  pointer-events: none;
}
.cta-card h2 { font-size: clamp(1.6rem, 3vw, 2.4rem); font-weight: 800; margin-bottom: 12px; }
.cta-card p { color: var(--text-secondary); font-size: 1rem; margin-bottom: 32px; }
.cta-actions { display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; }

/* Footer */
.footer { padding: 32px 0; border-top: 1px solid var(--border); }
.footer-content { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
.footer-brand { display: flex; align-items: center; gap: 8px; font-family: var(--font-display); font-weight: 700; font-size: 1.1rem; }
.footer-copy { font-size: 0.82rem; color: var(--text-muted); }
.footer-links { display: flex; gap: 20px; }
.footer-links a { font-size: 0.85rem; color: var(--text-secondary); transition: var(--transition); }
.footer-links a:hover { color: var(--accent-blue-light); }

/* Responsive */
@media (max-width: 900px) {
  .hero-content { grid-template-columns: 1fr; text-align: center; }
  .hero-visual { display: none; }
  .hero-actions { justify-content: center; }
  .hero-stats { justify-content: center; }
}
@media (max-width: 600px) {
  .section { padding: 50px 0; }
  .hero { padding: calc(var(--navbar-height) + 20px) 0 50px; }
  .cta-card { padding: 40px 20px; }
  .footer-content { flex-direction: column; text-align: center; }
}
</style>
