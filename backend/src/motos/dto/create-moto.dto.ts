import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';

export class CreateMotoDto {
  @IsString()
  nombre: string;

  @IsString()
  marca: string;

  @IsString()
  modelo: string;

  @IsNumber()
  @Min(0)
  precio: number;

  @IsNumber()
  @Min(0)
  stock: number;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  enPromocion?: boolean;

  @IsOptional()
  @IsNumber()
  precioAnterior?: number;

  @IsOptional()
  @IsNumber()
  descuento?: number;

  @IsOptional()
  @IsString()
  estado?: string;

  @IsOptional()
  @IsNumber()
  cilindrada?: number;

  @IsOptional()
  @IsString()
  tipo?: string;
}
