import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Moto, MotoDocument } from './schemas/moto.schema';
import { CreateMotoDto } from './dto/create-moto.dto';
import { UpdateMotoDto } from './dto/update-moto.dto';

@Injectable()
export class MotosService {
  constructor(@InjectModel(Moto.name) private motoModel: Model<MotoDocument>) {}

  // ── Crear moto ──────────────────────────────────────────────────────────────
  async create(createMotoDto: CreateMotoDto): Promise<Moto> {
    const newMoto = new this.motoModel(createMotoDto);
    return newMoto.save();
  }

  // ── Listar motos con filtros opcionales ─────────────────────────────────────
  async findAll(filters?: {
    marca?: string;
    precioMin?: number;
    precioMax?: number;
    busqueda?: string;
    tipo?: string;
    enPromocion?: boolean;
  }): Promise<Moto[]> {
    const query: any = {};

    if (filters?.marca) {
      query.marca = { $regex: filters.marca, $options: 'i' };
    }
    if (filters?.tipo) {
      query.tipo = { $regex: filters.tipo, $options: 'i' };
    }
    if (filters?.precioMin !== undefined || filters?.precioMax !== undefined) {
      query.precio = {};
      if (filters.precioMin !== undefined) query.precio.$gte = filters.precioMin;
      if (filters.precioMax !== undefined) query.precio.$lte = filters.precioMax;
    }
    if (filters?.busqueda) {
      query.$or = [
        { nombre: { $regex: filters.busqueda, $options: 'i' } },
        { marca: { $regex: filters.busqueda, $options: 'i' } },
        { modelo: { $regex: filters.busqueda, $options: 'i' } },
        { descripcion: { $regex: filters.busqueda, $options: 'i' } },
      ];
    }
    if (filters?.enPromocion !== undefined) {
      query.enPromocion = filters.enPromocion;
    }

    return this.motoModel.find(query).sort({ createdAt: -1 }).exec();
  }

  // ── Obtener una moto por ID ──────────────────────────────────────────────────
  async findOne(id: string): Promise<Moto> {
    const moto = await this.motoModel.findById(id).exec();
    if (!moto) {
      throw new NotFoundException(`Moto con id ${id} no encontrada`);
    }
    return moto;
  }

  // ── Actualizar moto ─────────────────────────────────────────────────────────
  async update(id: string, updateMotoDto: UpdateMotoDto): Promise<Moto> {
    const updated = await this.motoModel
      .findByIdAndUpdate(id, updateMotoDto, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Moto con id ${id} no encontrada`);
    }
    return updated;
  }

  // ── Eliminar moto ───────────────────────────────────────────────────────────
  async remove(id: string): Promise<{ message: string }> {
    const deleted = await this.motoModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException(`Moto con id ${id} no encontrada`);
    }
    return { message: 'Moto eliminada exitosamente' };
  }

  // ── Reducir stock (usado en cotizaciones/compras) ────────────────────────────
  async reducirStock(id: string, cantidad: number): Promise<Moto> {
    const moto = await this.motoModel.findById(id).exec();
    if (!moto) throw new NotFoundException(`Moto con id ${id} no encontrada`);
    if (moto.stock < cantidad) {
      throw new BadRequestException(
        `Stock insuficiente. Stock disponible: ${moto.stock}`,
      );
    }
    moto.stock -= cantidad;
    if (moto.stock === 0) moto.estado = 'agotado';
    return moto.save();
  }

  // ── Estadísticas para el dashboard ──────────────────────────────────────────
  async getStats() {
    const total = await this.motoModel.countDocuments();
    const activas = await this.motoModel.countDocuments({ estado: 'activo' });
    const agotadas = await this.motoModel.countDocuments({ estado: 'agotado' });
    const enPromocion = await this.motoModel.countDocuments({ enPromocion: true });

    const precioPromedio = await this.motoModel.aggregate([
      { $group: { _id: null, promedio: { $avg: '$precio' } } },
    ]);

    const porMarca = await this.motoModel.aggregate([
      { $group: { _id: '$marca', cantidad: { $sum: 1 } } },
      { $sort: { cantidad: -1 } },
      { $limit: 10 },
    ]);

    return {
      total,
      activas,
      agotadas,
      enPromocion,
      precioPromedio: precioPromedio[0]?.promedio || 0,
      porMarca,
    };
  }
}
