import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MotosService } from './motos.service';
import { CreateMotoDto } from './dto/create-moto.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UpdateMotoDto } from './dto/update-moto.dto';

@Controller('motos')
export class MotosController {
  constructor(private readonly motosService: MotosService) {}

  // POST /api/motos
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @Post()
  create(@Body() createMotoDto: CreateMotoDto) {
    return this.motosService.create(createMotoDto);
  }

  // GET /api/motos/stats
  @UseGuards(JwtAuthGuard)
  @Get('stats')
  getStats() {
    return this.motosService.getStats();
  }

  // GET /api/motos?marca=Honda&precioMin=1000&precioMax=5000&busqueda=cbr
  @Get()
  findAll(
    @Query('marca') marca?: string,
    @Query('precioMin') precioMin?: string,
    @Query('precioMax') precioMax?: string,
    @Query('busqueda') busqueda?: string,
    @Query('tipo') tipo?: string,
    @Query('enPromocion') enPromocion?: string,
  ) {
    return this.motosService.findAll({
      marca,
      precioMin: precioMin ? parseFloat(precioMin) : undefined,
      precioMax: precioMax ? parseFloat(precioMax) : undefined,
      busqueda,
      tipo,
      enPromocion: enPromocion === 'true' ? true : undefined,
    });
  }

  // GET /api/motos/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.motosService.findOne(id);
  }

  // PATCH /api/motos/:id
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMotoDto: UpdateMotoDto) {
    return this.motosService.update(id, updateMotoDto);
  }

  // PATCH /api/motos/:id/stock
  @Patch(':id/stock')
  reducirStock(
    @Param('id') id: string,
    @Body('cantidad') cantidad: number,
  ) {
    return this.motosService.reducirStock(id, cantidad);
  }

  // DELETE /api/motos/:id
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.motosService.remove(id);
  }
}
