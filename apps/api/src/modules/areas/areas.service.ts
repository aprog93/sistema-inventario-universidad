import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AreaType as PrismaAreaType, RoleName as PrismaRoleName } from '@prisma/client';
import { PrismaService } from '../../config/prisma.service';
import { CreateAreaDto, UpdateAreaDto } from '@inventario/shared';

@Injectable()
export class AreasService {
  constructor(private readonly prisma: PrismaService) {}

  private expectedRoleByType(type: PrismaAreaType) {
    return type === PrismaAreaType.DEPARTMENT ? PrismaRoleName.DEPT_HEAD : PrismaRoleName.LAB_TECH;
  }

  private async validateResponsibleUser(type: PrismaAreaType, responsibleUserId?: string | null) {
    if (!responsibleUserId) return;

    const user = await this.prisma.user.findUnique({
      where: { id: responsibleUserId },
      include: { role: true },
    });

    if (!user) throw new NotFoundException('Usuario responsable no encontrado');

    const expectedRole = this.expectedRoleByType(type);
    if (user.role.name !== expectedRole) {
      throw new BadRequestException(`El responsable del área debe tener rol ${expectedRole}`);
    }
  }

  async findAll(search?: string, type?: 'DEPARTMENT' | 'LAB') {
    return this.prisma.area.findMany({
      where: {
        is_active: true,
        ...(type && { type: type as PrismaAreaType }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { code: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      include: {
        parent: true,
        responsible_user: {
          include: { role: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    const area = await this.prisma.area.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        responsible_user: { include: { role: true } },
      },
    });

    if (!area) throw new NotFoundException('Área no encontrada');
    return area;
  }

  async create(dto: CreateAreaDto) {
    const existing = await this.prisma.area.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('El código del área ya existe');

    const type = dto.type as PrismaAreaType;
    await this.validateResponsibleUser(type, dto.responsible_user_id);

    return this.prisma.area.create({
      data: {
        ...dto,
        type,
        parent_id: dto.parent_id || null,
        responsible_user_id: dto.responsible_user_id || null,
      },
      include: { parent: true, responsible_user: { include: { role: true } } },
    });
  }

  async update(id: string, dto: UpdateAreaDto) {
    const current = await this.findById(id);
    const type = (dto.type as PrismaAreaType | undefined) || current.type;

    await this.validateResponsibleUser(type, dto.responsible_user_id ?? current.responsible_user_id);

    return this.prisma.area.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.type && { type }),
        ...(dto.parent_id !== undefined && { parent_id: dto.parent_id || null }),
        ...(dto.responsible_user_id !== undefined && { responsible_user_id: dto.responsible_user_id || null }),
      },
      include: { parent: true, responsible_user: { include: { role: true } } },
    });
  }

  async remove(id: string) {
    await this.findById(id);

    const [equipmentCount, usersCount, childCount] = await Promise.all([
      this.prisma.equipment.count({ where: { area_id: id, status: { not: 'DECOMMISSIONED' } } }),
      this.prisma.user.count({ where: { area_id: id, is_active: true } }),
      this.prisma.area.count({ where: { parent_id: id, is_active: true } }),
    ]);

    if (equipmentCount > 0 || usersCount > 0 || childCount > 0) {
      throw new ConflictException('No se puede eliminar un área con equipos, usuarios o subáreas asociadas');
    }

    return this.prisma.area.update({ where: { id }, data: { is_active: false } });
  }
}
