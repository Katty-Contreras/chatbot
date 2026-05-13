import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cotizacion, CotizacionDocument } from './schemas/cotizacion.schema';
import { CreateCotizacionDto } from './dto/create-cotizacion.dto';
import { MotosService } from '../motos/motos.service';

@Injectable()
export class CotizacionesService {
  constructor(
    @InjectModel(Cotizacion.name)
    private cotizacionModel: Model<CotizacionDocument>,
    private readonly motosService: MotosService,
  ) {}

  // ── Crear cotización ─────────────────────────────────────────────────────────
  async create(createCotizacionDto: CreateCotizacionDto): Promise<Cotizacion> {
    // Validar stock y calcular total real
    let totalCalculado = 0;
    const itemsValidados = [];

    for (const item of createCotizacionDto.items) {
      const moto = await this.motosService.findOne(item.motoId);

      if (moto.stock < item.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para "${moto.nombre}". Disponible: ${moto.stock}`,
        );
      }

      const subtotal = moto.precio * item.cantidad;
      totalCalculado += subtotal;

      itemsValidados.push({
        motoId: item.motoId,
        nombre: moto.nombre,
        marca: moto.marca,
        modelo: moto.modelo,
        imagen: (moto as any).imagen || '',
        precio: moto.precio,
        cantidad: item.cantidad,
        subtotal,
      });
    }

    // Generar número de referencia único
    const numeroReferencia = `COT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const nuevaCotizacion = new this.cotizacionModel({
      ...createCotizacionDto,
      items: itemsValidados,
      total: totalCalculado,
      numeroReferencia,
    });

    return nuevaCotizacion.save();
  }

  // ── Listar todas las cotizaciones ────────────────────────────────────────────
  async findAll(filtros?: { estado?: string; clienteEmail?: string }): Promise<Cotizacion[]> {
    const query: any = {};
    if (filtros?.estado) query.estado = filtros.estado;
    if (filtros?.clienteEmail) {
      query.clienteEmail = { $regex: filtros.clienteEmail, $options: 'i' };
    }
    return this.cotizacionModel.find(query).sort({ createdAt: -1 }).exec();
  }

  // ── Obtener una cotización por ID ────────────────────────────────────────────
  async findOne(id: string): Promise<Cotizacion> {
    const cotizacion = await this.cotizacionModel.findById(id).exec();
    if (!cotizacion) {
      throw new NotFoundException(`Cotización con id ${id} no encontrada`);
    }
    return cotizacion;
  }

  // ── Actualizar estado de cotización ──────────────────────────────────────────
  async updateEstado(id: string, estado: string): Promise<Cotizacion> {
    const estadosValidos = ['pendiente', 'aprobada', 'rechazada', 'completada'];
    if (!estadosValidos.includes(estado)) {
      throw new BadRequestException(`Estado inválido. Opciones: ${estadosValidos.join(', ')}`);
    }

    const cotizacion = await this.cotizacionModel
      .findByIdAndUpdate(id, { estado }, { new: true })
      .exec();
    if (!cotizacion) throw new NotFoundException(`Cotización con id ${id} no encontrada`);

    // Si se aprueba/completa, reducir stock
    if (estado === 'completada') {
      for (const item of cotizacion.items) {
        try {
          await this.motosService.reducirStock(item.motoId, item.cantidad);
        } catch (e) {
          // Continuar aunque falle un item
          console.warn(`No se pudo reducir stock para moto ${item.motoId}:`, e.message);
        }
      }
    }

    return cotizacion;
  }

  // ── Eliminar cotización ──────────────────────────────────────────────────────
  async remove(id: string): Promise<{ message: string }> {
    const deleted = await this.cotizacionModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException(`Cotización con id ${id} no encontrada`);
    return { message: 'Cotización eliminada exitosamente' };
  }

  // ── Estadísticas de cotizaciones ─────────────────────────────────────────────
  async getStats() {
    const total = await this.cotizacionModel.countDocuments();
    const pendientes = await this.cotizacionModel.countDocuments({ estado: 'pendiente' });
    const aprobadas = await this.cotizacionModel.countDocuments({ estado: 'aprobada' });
    const completadas = await this.cotizacionModel.countDocuments({ estado: 'completada' });

    const totalVentas = await this.cotizacionModel.aggregate([
      { $match: { estado: { $in: ['aprobada', 'completada'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]);

    return {
      total,
      pendientes,
      aprobadas,
      completadas,
      totalVentas: totalVentas[0]?.total || 0,
    };
  }
}
