import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesController } from './cotizaciones.controller';
import { Cotizacion, CotizacionSchema } from './schemas/cotizacion.schema';
import { MotosModule } from '../motos/motos.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Cotizacion.name, schema: CotizacionSchema }]),
    MotosModule, // Para acceder al servicio de motos (validar stock)
  ],
  controllers: [CotizacionesController],
  providers: [CotizacionesService],
})
export class CotizacionesModule {}
