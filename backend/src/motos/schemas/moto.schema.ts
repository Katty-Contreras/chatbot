import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MotoDocument = Moto & Document;

@Schema({ timestamps: true })
export class Moto {
  @Prop({ required: true, trim: true })
  nombre: string;

  @Prop({ required: true, trim: true })
  marca: string;

  @Prop({ required: true, trim: true })
  modelo: string;

  @Prop({ required: true, min: 0 })
  precio: number;

  @Prop({ required: true, min: 0, default: 0 })
  stock: number;

  @Prop({ default: '' })
  imagen: string;

  @Prop({ default: '' })
  descripcion: string;

  @Prop({ default: false })
  enPromocion: boolean;

  @Prop({ default: 0 })
  precioAnterior: number;

  @Prop({ default: 0 })
  descuento: number; // porcentaje de descuento

  @Prop({ default: 'activo', enum: ['activo', 'agotado', 'descontinuado'] })
  estado: string;

  @Prop({ default: 0 })
  cilindrada: number; // cc

  @Prop({ default: '' })
  tipo: string; // deportiva, naked, scooter, custom, etc.
}

export const MotoSchema = SchemaFactory.createForClass(Moto);
