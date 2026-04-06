import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { CreateLocationDto, UpdateLocationDto } from '@inventario/shared';
import { LocationType as PrismaLocationType } from '@prisma/client';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(areaId?: string) {
    return this.prisma.location.findMany({
      where: { is_active: true, area_id: areaId },
      include: { area: true, parent: true, children: true },
    });
  }

  async findById(id: string) {
    const loc = await this.prisma.location.findUnique({
      where: { id },
      include: { area: true, parent: true, children: true },
    });
    if (!loc) throw new NotFoundException('Ubicación no encontrada');
    return loc;
  }

  async create(dto: CreateLocationDto) {
    return this.prisma.location.create({
      data: {
        ...dto,
        area_id: dto.area_id || null,
        type: dto.type as PrismaLocationType,
      },
    });
  }

  async update(id: string, dto: UpdateLocationDto) {
    await this.findById(id);
    return this.prisma.location.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.area_id !== undefined && { area_id: dto.area_id || null }),
        ...(dto.type && { type: dto.type as PrismaLocationType }),
      } as any,
    });
  }

  async remove(id: string) {
    await this.findById(id);
    const equipmentCount = await this.prisma.equipment.count({ where: { location_id: id } });
    if (equipmentCount > 0) throw new ConflictException('No se puede eliminar una ubicación con equipos asignados');
    return this.prisma.location.update({ where: { id }, data: { is_active: false } });
  }
}
