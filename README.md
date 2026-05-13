# 🏍️ MotoKati - Plataforma de Venta de Motos

Aplicación web completa para tienda de motos con diseño premium.

## 🏗️ Arquitectura
```
motoskati/
├── backend/    # NestJS + MongoDB Atlas
└── frontend/   # Vue 3 + Vite + Pinia
```

## ⚡ Instalación Rápida

### 1. Backend (NestJS)
```bash
cd backend
npm install
```

**Configura MongoDB Atlas en `.env`:**
```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/motoskati
PORT=3001
```

```bash
npm run start:dev
# API disponible en http://localhost:3001/api
```

### 2. Frontend (Vue.js)
```bash
cd frontend
npm install
npm run dev
# App disponible en http://localhost:5173
```

## 🔗 Endpoints API

| Método | Ruta                          | Descripción              |
|--------|-------------------------------|--------------------------|
| GET    | /api/motos                    | Listar motos (con filtros)|
| GET    | /api/motos/:id                | Obtener una moto         |
| POST   | /api/motos                    | Crear moto               |
| PATCH  | /api/motos/:id                | Actualizar moto          |
| DELETE | /api/motos/:id                | Eliminar moto            |
| GET    | /api/motos/stats              | Estadísticas motos       |
| GET    | /api/cotizaciones             | Listar cotizaciones      |
| POST   | /api/cotizaciones             | Crear cotización         |
| PATCH  | /api/cotizaciones/:id/estado  | Cambiar estado           |
| DELETE | /api/cotizaciones/:id         | Eliminar cotización      |
| GET    | /api/cotizaciones/stats       | Estadísticas cotizaciones|

## 🎨 Características
- Diseño dark premium con animaciones
- CRUD completo de motos
- Sistema de cotizaciones con carrito
- Panel administrativo con sidebar
- Chatbot flotante
- Botón WhatsApp
- Sistema de favoritos (localStorage)
- Filtros: búsqueda, marca, precio, tipo, promociones
- Notificaciones toast
- Responsive (móvil, tablet, escritorio)

## 📱 Configurar WhatsApp
En `frontend/src/components/WhatsAppButton.vue`:
```js
const WHATSAPP_NUMBER = '5' // Tu número con código de país
```
