import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MotosModule } from './motos/motos.module';
import { CotizacionesModule } from './cotizaciones/cotizaciones.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { UploadsModule } from './uploads/uploads.module';
import { ServeStaticModule } from '@nestjs/serve-static';

// Cargar variables de entorno manualmente
import * as fs from 'fs';
import * as path from 'path';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const [key, ...rest] = line.split('=');
      if (key && rest.length) {
        process.env[key.trim()] = rest.join('=').trim();
      }
    }
  }
}
loadEnv();

@Module({
  imports: [
    // Conexión a MongoDB Atlas con opciones de tolerancia para Windows
    MongooseModule.forRoot(
      process.env.MONGODB_URI ||
        'mongodb+srv://motoskati:motoskati2024@cluster0.mongodb.net/motoskati?retryWrites=true&w=majority',
      {
        serverSelectionTimeoutMS: 10000,  // 10 seg para seleccionar servidor
        connectTimeoutMS: 10000,           // 10 seg timeout de conexión
        socketTimeoutMS: 45000,            // 45 seg timeout de socket
      },
    ),
    MotosModule,
    CotizacionesModule,
    AuthModule,
    UsersModule,
    UploadsModule,
    ServeStaticModule.forRoot({
      rootPath: path.join(process.cwd(), 'uploads'),
      serveRoot: '/uploads/',
    }),
  ],
})
export class AppModule {}
