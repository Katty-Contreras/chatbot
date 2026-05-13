// ⚡ Forzar DNS de Google para resolver SRV de MongoDB Atlas
// (el DNS del router local puede no resolver registros SRV)
import * as dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para el frontend Vue.js
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4173'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Prefijo global para todas las rutas
  app.setGlobalPrefix('api');

  // ⚡ Seed Superadmin por defecto
  const usersService = app.get(require('./users/users.service').UsersService);
  if ((await usersService.count()) === 0) {
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash('admin123', 10);
    await usersService.create({
      nombre: 'Administrador Principal',
      email: 'admin@motoskati.com',
      passwordHash: hash,
      rol: 'superadmin',
    });
    console.log('✅ Superadmin inicializado: admin@motoskati.com / admin123');
  }

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Servidor corriendo en el puerto ${port}`);
}

bootstrap();
