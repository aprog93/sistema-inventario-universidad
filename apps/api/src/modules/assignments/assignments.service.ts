import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { TransferEquipmentDto } from '@inventario/shared';
import { RoleName } from '@prisma/client';

@Injectable()
export class AssignmentsService {
  constructor(private readonly prisma: PrismaService) {}

  private expectedResponsibleRole(areaType: 'DEPARTMENT' | 'LAB') {
    return areaType === 'DEPARTMENT' ? RoleName.DEPT_HEAD : RoleName.LAB_TECH;
  }

  private async getActor(actorUserId: string) {
    if (!actorUserId) throw new ForbiddenException('Usuario autenticado requerido');
    const actor = await this.prisma.user.findUnique({ where: { id: actorUserId }, include: { role: true, area: true } });
    if (!actor) throw new ForbiddenException('Usuario no encontrado');
    return actor;
  }

  async findAll(actorUserId?: string, actorRole?: string) {
    let where: Record<string, unknown> = {};

    if (actorUserId && actorRole && actorRole !== RoleName.ADMIN && actorRole !== RoleName.AUDITOR) {
      const actor = await this.getActor(actorUserId);
      if (actor.role.name === RoleName.DEPT_HEAD || actor.role.name === RoleName.LAB_TECH) {
        where = {
          OR: [{ from_area_id: actor.area_id || '__sin-area__' }, { to_area_id: actor.area_id || '__sin-area__' }],
        };
      } else if (actor.role.name === RoleName.TECH) {
        where = { performed_by: actor.id };
      }
    }

    return this.prisma.equipmentAssignment.findMany({
      where,
      include: { equipment: true, from_area: true, to_area: true, performer: true },
      orderBy: { assigned_at: 'desc' },
    });
  }

  async findByEquipment(equipmentId: string, actorUserId?: string, actorRole?: string) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id: equipmentId } });
    if (!equipment) throw new NotFoundException('Equipo no encontrado');

    if (actorUserId && actorRole && actorRole !== RoleName.ADMIN && actorRole !== RoleName.AUDITOR) {
      const actor = await this.getActor(actorUserId);
      if (actor.role.name === RoleName.TECH) {
        throw new ForbiddenException('No tenés acceso a movimientos por equipo');
      }
      if ((actor.role.name === RoleName.DEPT_HEAD || actor.role.name === RoleName.LAB_TECH) && actor.area_id !== equipment.area_id) {
        throw new ForbiddenException('No tenés acceso a movimientos de este equipo');
      }
    }

    return this.prisma.equipmentAssignment.findMany({
      where: { equipment_id: equipmentId },
      include: { from_area: true, to_area: true, performer: true },
      orderBy: { assigned_at: 'desc' },
    });
  }

  async transfer(equipmentId: string, dto: TransferEquipmentDto, performerUserId: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: equipmentId },
      include: { area: true },
    });
    if (!equipment) throw new NotFoundException('Equipo no encontrado');

    if (!equipment.area_id) {
      throw new BadRequestException('El equipo no tiene un área asignada');
    }

    if (equipment.area_id === dto.to_area_id) {
      throw new BadRequestException('El equipo ya pertenece a esa área');
    }

    const [targetArea, performer] = await Promise.all([
      this.prisma.area.findUnique({ where: { id: dto.to_area_id } }),
      this.prisma.user.findUnique({ where: { id: performerUserId }, include: { role: true, area: true } }),
    ]);

    if (!targetArea) throw new NotFoundException('Área destino no encontrada');
    if (!performer) throw new NotFoundException('Usuario ejecutor no encontrado');

    const currentArea = equipment.area;
    if (!currentArea) throw new BadRequestException('El equipo no tiene un área origen válida');

    const expectedRole = this.expectedResponsibleRole(currentArea.type);
    const isAdmin = performer.role.name === RoleName.ADMIN;
    const isResponsibleUser = currentArea.responsible_user_id === performer.id;
    const matchesContextRole = performer.role.name === expectedRole && performer.area_id === currentArea.id;

    if (!isAdmin && !isResponsibleUser && !matchesContextRole) {
      throw new BadRequestException('El usuario no tiene responsabilidad contextual sobre el área del equipo');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.equipmentAssignment.create({
        data: {
          equipment_id: equipmentId,
          from_department_id: null,
          to_department_id: null,
          from_area_id: equipment.area_id,
          to_area_id: dto.to_area_id,
          reason: dto.reason,
          performed_by: performerUserId,
        },
      });

      return tx.equipment.update({
        where: { id: equipmentId },
        data: { area_id: dto.to_area_id },
        include: { category: true, area: true, location: true },
      });
    });
  }
}
