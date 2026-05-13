import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
  IsEmail,
  Min,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ItemCotizacionDto {
  @IsString()
  motoId: string;

  @IsString()
  nombre: string;

  @IsString()
  marca: string;

  @IsString()
  modelo: string;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsNumber()
  precio: number;

  @IsNumber()
  @Min(1)
  cantidad: number;

  @IsNumber()
  subtotal: number;
}

export class CreateCotizacionDto {
  @IsString()
  clienteNombre: string;

  @IsEmail()
  clienteEmail: string;

  @IsOptional()
  @IsString()
  clienteTelefono?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemCotizacionDto)
  items: ItemCotizacionDto[];

  @IsNumber()
  @Min(0)
  total: number;

  @IsOptional()
  @IsString()
  notas?: string;
}
