import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CreateCotizacionDto } from './dto/create-cotizacion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('cotizaciones')
export class CotizacionesController {
  constructor(private readonly cotizacionesService: CotizacionesService) {}

  // POST /api/cotizaciones
  @Post()
  create(@Body() createCotizacionDto: CreateCotizacionDto) {
    return this.cotizacionesService.create(createCotizacionDto);
  }

  // GET /api/cotizaciones/stats
  @UseGuards(JwtAuthGuard)
  @Get('stats')
  getStats() {
    return this.cotizacionesService.getStats();
  }

  // GET /api/cotizaciones?estado=pendiente&clienteEmail=test@test.com
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
    @Query('estado') estado?: string,
    @Query('clienteEmail') clienteEmail?: string,
  ) {
    return this.cotizacionesService.findAll({ estado, clienteEmail });
  }

  // GET /api/cotizaciones/:id
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cotizacionesService.findOne(id);
  }

  // PATCH /api/cotizaciones/:id/estado
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'vendedor')
  @Patch(':id/estado')
  updateEstado(
    @Param('id') id: string,
    @Body('estado') estado: string,
  ) {
    return this.cotizacionesService.updateEstado(id, estado);
  }

  // DELETE /api/cotizaciones/:id
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cotizacionesService.remove(id);
  }
}
