import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MotosService } from './motos.service';
import { MotosController } from './motos.controller';
import { Moto, MotoSchema } from './schemas/moto.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Moto.name, schema: MotoSchema }])],
  controllers: [MotosController],
  providers: [MotosService],
  exports: [MotosService], // Exportar para usar en cotizaciones
})
export class MotosModule {}
