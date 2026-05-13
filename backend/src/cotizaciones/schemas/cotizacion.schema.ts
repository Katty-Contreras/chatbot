import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CotizacionDocument = Cotizacion & Document;

// Sub-schema para cada ítem de la cotización
export class ItemCotizacion {
  motoId: string;
  nombre: string;
  marca: string;
  modelo: string;
  imagen: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

@Schema({ timestamps: true })
export class Cotizacion {
  @Prop({ required: true, trim: true })
  clienteNombre: string;

  @Prop({ required: true, trim: true })
  clienteEmail: string;

  @Prop({ trim: true })
  clienteTelefono: string;

  @Prop({ type: [Object], required: true })
  items: ItemCotizacion[];

  @Prop({ required: true, min: 0 })
  total: number;

  @Prop({
    default: 'pendiente',
    enum: ['pendiente', 'aprobada', 'rechazada', 'completada'],
  })
  estado: string;

  @Prop({ default: '' })
  notas: string;

  @Prop({ default: '' })
  numeroReferencia: string;
}

export const CotizacionSchema = SchemaFactory.createForClass(Cotizacion);
