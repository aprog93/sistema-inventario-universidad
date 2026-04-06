import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { CreateEquipmentDto, UpdateEquipmentDto, ChangeEquipmentStatusDto, EquipmentFilters } from '@inventario/shared';
import { EquipmentStatus } from '@inventario/shared';
import { AreaType, RoleName } from '@prisma/client';

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  private expectedResponsibleRole(areaType: AreaType) {
    return areaType === AreaType.DEPARTMENT ? RoleName.DEPT_HEAD : RoleName.LAB_TECH;
  }

  private async validateAreaResponsibility(areaId?: string | null) {
    if (!areaId) throw new BadRequestException('area_id es obligatorio');

    const area = await this.prisma.area.findUnique({
      where: { id: areaId },
      include: { responsible_user: { include: { role: true } } },
    });

    if (!area) throw new NotFoundException('Área no encontrada');

    if (area.responsible_user) {
      const expectedRole = this.expectedResponsibleRole(area.type);
      if (area.responsible_user.role.name !== expectedRole) {
        throw new BadRequestException(`El responsable del área debe tener rol ${expectedRole}`);
      }
    }

    return area;
  }

  private async getActor(actorUserId: string) {
    if (!actorUserId) throw new ForbiddenException('Usuario autenticado requerido');

    const actor = await this.prisma.user.findUnique({
      where: { id: actorUserId },
      include: { role: true, area: true },
    });

    if (!actor) throw new ForbiddenException('Usuario no encontrado');
    return actor;
  }

  private async assertOwnership(actorUserId: string, actorRole: string, areaId?: string | null) {
    if (actorRole === RoleName.ADMIN || actorRole === RoleName.AUDITOR) return;
    const actor = await this.getActor(actorUserId);
    if (actor.role.name === RoleName.TECH) {
      throw new ForbiddenException('Rol sin permisos de gestión de activos');
    }

    if (!areaId) throw new ForbiddenException('Área requerida para validar ownership');

    if (actor.area_id !== areaId) {
      throw new ForbiddenException('No tenés ownership contextual sobre esta área');
    }
  }

  private async buildVisibilityWhere(actorUserId: string, actorRole: string) {
    if (actorRole === RoleName.ADMIN || actorRole === RoleName.AUDITOR) return {};

    const actor = await this.getActor(actorUserId);
    if (actor.role.name === RoleName.DEPT_HEAD || actor.role.name === RoleName.LAB_TECH) {
      return { area_id: actor.area_id || '__sin-area__' };
    }

    if (actor.role.name === RoleName.TECH) {
      return {
        maintenance_requests: {
          some: {
            assigned_to: actor.id,
          },
        },
      };
    }

    return {};
  }

  async findAll(filters: EquipmentFilters, actorUserId: string, actorRole: string) {
    const { page = 1, limit = 20, search, areaId, status, categoryId } = filters;
    const skip = (page - 1) * limit;
    const visibilityWhere = await this.buildVisibilityWhere(actorUserId, actorRole);

    const where: Record<string, unknown> = {
      status: { not: EquipmentStatus.DECOMMISSIONED },
      ...visibilityWhere,
      ...(areaId && { area_id: areaId }),
      ...(status && { status }),
      ...(categoryId && { category_id: categoryId }),
      ...(search && {
        OR: [
          { inventory_number: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { serial_number: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.equipment.findMany({
        skip,
        take: limit,
        where,
        include: { category: true, area: true, location: true },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.equipment.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string, actorUserId?: string, actorRole?: string) {
    const eq = await this.prisma.equipment.findUnique({
      where: { id },
      include: { category: true, area: true, location: true },
    });
    if (!eq) throw new NotFoundException('Equipo no encontrado');

    if (actorUserId && actorRole) {
      const visibilityWhere = await this.buildVisibilityWhere(actorUserId, actorRole);
      if (Object.keys(visibilityWhere).length > 0) {
        const visible = await this.prisma.equipment.findFirst({ where: { id, ...visibilityWhere } as any });
        if (!visible) throw new ForbiddenException('No tenés acceso a este equipo');
      }
    }

    return eq;
  }

  async create(dto: CreateEquipmentDto, actorUserId: string, actorRole: string) {
    const existing = await this.prisma.equipment.findUnique({
      where: { inventory_number: dto.inventory_number },
    });
    if (existing) throw new ConflictException('El número de inventario ya existe');

    await this.validateAreaResponsibility(dto.area_id);
    await this.assertOwnership(actorUserId, actorRole, dto.area_id);

    return this.prisma.equipment.create({
      data: {
        inventory_number: dto.inventory_number,
        name: dto.name,
        description: dto.description,
        serial_number: dto.serial_number,
        category_id: dto.category_id,
        area_id: dto.area_id,
        purchase_date: dto.purchase_date ? new Date(dto.purchase_date) : null,
        location_id: dto.location_id || null,
      },
      include: { category: true, area: true, location: true },
    });
  }

  async update(id: string, dto: UpdateEquipmentDto, actorUserId: string, actorRole: string) {
    const current = await this.findById(id, actorUserId, actorRole);

    if (dto.inventory_number) {
      throw new BadRequestException('inventory_number es inmutable');
    }

    if (dto.area_id) {
      await this.validateAreaResponsibility(dto.area_id);
    }

    await this.assertOwnership(actorUserId, actorRole, dto.area_id || current.area_id);

    return this.prisma.equipment.update({
      where: { id },
      data: {
        ...dto,
        purchase_date: dto.purchase_date ? new Date(dto.purchase_date) : undefined,
      },
      include: { category: true, area: true, location: true },
    });
  }

  async changeStatus(id: string, dto: ChangeEquipmentStatusDto, actorUserId: string, actorRole: string) {
    const equipment = await this.findById(id, actorUserId, actorRole);
    await this.assertOwnership(actorUserId, actorRole, equipment.area_id);

    // DECOMMISSIONED is terminal
    if (equipment.status === EquipmentStatus.DECOMMISSIONED) {
      throw new BadRequestException('DECOMMISSIONED es un estado terminal');
    }

    // Can't decommission equipment on loan
    if (dto.status === EquipmentStatus.DECOMMISSIONED && equipment.status === EquipmentStatus.ON_LOAN) {
      throw new BadRequestException('El equipo debe ser devuelto antes de decomisionar');
    }

    return this.prisma.equipment.update({
      where: { id },
      data: { status: dto.status as EquipmentStatus },
      include: { category: true, area: true, location: true },
    });
  }

  async decommission(id: string, reason?: string, actorUserId?: string, actorRole?: string) {
    const equipment = await this.findById(id, actorUserId, actorRole);

    if (equipment.status === EquipmentStatus.ON_LOAN) {
      throw new BadRequestException('El equipo debe ser devuelto antes de decomisionar');
    }

    if (equipment.status === EquipmentStatus.DECOMMISSIONED) {
      throw new BadRequestException('El equipo ya está decomisionado');
    }

    return this.prisma.equipment.update({
      where: { id },
      data: { status: EquipmentStatus.DECOMMISSIONED },
    });
  }

  async getAssignments(equipmentId: string, actorUserId: string, actorRole: string) {
    await this.findById(equipmentId, actorUserId, actorRole);

    return this.prisma.equipmentAssignment.findMany({
      where: { equipment_id: equipmentId },
      include: {
        from_area: true,
        to_area: true,
        performer: true,
      },
      orderBy: { assigned_at: 'desc' },
    });
  }
}
