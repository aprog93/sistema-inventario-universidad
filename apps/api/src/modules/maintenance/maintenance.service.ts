import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { MaintenanceStatus as PrismaMaintenanceStatus, MaintenanceType as PrismaMaintenanceType, Priority as PrismaPriority, RoleName } from '@prisma/client';
import { CreateMaintenanceDto, AssignMaintenanceDto, CompleteMaintenanceDto } from '@inventario/shared';
import { MaintenanceStatus, EquipmentStatus } from '@inventario/shared';

@Injectable()
export class MaintenanceService {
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

  async findAll(status?: string, assignedTo?: string, areaId?: string, requestedBy?: string, actorUserId?: string, actorRole?: string) {
    let scopedAreaId = areaId;
    let scopedAssignedTo = assignedTo;
    let scopedRequestedBy = requestedBy;

    if (actorUserId && actorRole && actorRole !== RoleName.ADMIN && actorRole !== RoleName.AUDITOR) {
      const actor = await this.getActor(actorUserId);
      if (actor.role.name === RoleName.TECH) {
        scopedAssignedTo = actor.id;
      } else if (actor.role.name === RoleName.DEPT_HEAD || actor.role.name === RoleName.LAB_TECH) {
        scopedAreaId = actor.area_id || undefined;
        scopedRequestedBy = actor.id;
      }
    }

    return this.prisma.maintenanceRequest.findMany({
      where: {
        ...(status && { status: status as PrismaMaintenanceStatus }),
        ...(scopedAssignedTo && { assigned_to: scopedAssignedTo }),
        ...(scopedRequestedBy && { requested_by: scopedRequestedBy }),
        ...(scopedAreaId && { equipment: { area_id: scopedAreaId } }),
      },
      include: {
        equipment: { include: { area: true } },
        requester: { include: { role: true, area: true } },
        assignee: { include: { role: true, area: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findById(id: string) {
    const req = await this.prisma.maintenanceRequest.findUnique({
      where: { id },
      include: {
        equipment: { include: { area: true } },
        requester: { include: { role: true, area: true } },
        assignee: { include: { role: true, area: true } },
      },
    });
    if (!req) throw new NotFoundException('Solicitud de mantenimiento no encontrada');
    return req;
  }

  async create(dto: CreateMaintenanceDto, requesterUserId: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: dto.equipment_id },
      include: { area: true },
    });
    if (!equipment) throw new NotFoundException('Equipo no encontrado');
    if (!equipment.area) throw new BadRequestException('El equipo debe pertenecer a un área');

    const requester = await this.prisma.user.findUnique({
      where: { id: requesterUserId },
      include: { role: true, area: true },
    });

    if (!requester) throw new NotFoundException('Usuario solicitante no encontrado');

    const expectedRole = this.expectedResponsibleRole(equipment.area.type);
    const isAdmin = requester.role.name === RoleName.ADMIN;
    const isResponsibleUser = equipment.area.responsible_user_id === requester.id;
    const matchesContextRole = requester.role.name === expectedRole && requester.area_id === equipment.area_id;

    if (!isAdmin && !isResponsibleUser && !matchesContextRole) {
      throw new BadRequestException('El solicitante no es responsable contextual del área del equipo');
    }

    return this.prisma.maintenanceRequest.create({
      data: {
        equipment_id: dto.equipment_id,
        requested_by: requesterUserId,
        type: dto.type as PrismaMaintenanceType,
        priority: dto.priority as PrismaPriority,
        description: dto.description,
      },
      include: {
        equipment: { include: { area: true } },
        requester: { include: { role: true, area: true } },
      },
    });
  }

  async approve(id: string) {
    await this.findById(id);
    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { status: MaintenanceStatus.APPROVED },
    });
  }

  async assign(id: string, dto: AssignMaintenanceDto) {
    const req = await this.findById(id);
    if (req.status !== MaintenanceStatus.APPROVED) {
      throw new BadRequestException('Solo se pueden asignar solicitudes aprobadas');
    }

    const assignee = await this.prisma.user.findUnique({ where: { id: dto.assigned_to }, include: { role: true } });
    if (!assignee) throw new NotFoundException('Técnico asignado no encontrado');
    if (assignee.role.name !== RoleName.TECH) {
      throw new BadRequestException('Solo usuarios con rol TECH pueden ejecutar mantenimiento');
    }

    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { assigned_to: dto.assigned_to, status: MaintenanceStatus.ASSIGNED },
    });
  }

  async start(id: string) {
    const req = await this.findById(id);
    if (req.status !== MaintenanceStatus.ASSIGNED) {
      throw new BadRequestException('Solo se pueden iniciar solicitudes asignadas');
    }

    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { status: MaintenanceStatus.IN_PROGRESS, started_at: new Date() },
    });
  }

  async complete(id: string, dto: CompleteMaintenanceDto) {
    const req = await this.findById(id);
    if (req.status !== MaintenanceStatus.IN_PROGRESS) {
      throw new BadRequestException('Solo se pueden completar solicitudes en progreso');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.maintenanceRequest.update({
        where: { id },
        data: {
          status: MaintenanceStatus.COMPLETED,
          completed_at: new Date(),
          observations: dto.description,
        },
      });

      await tx.equipment.update({
        where: { id: req.equipment_id },
        data: { status: EquipmentStatus.OPERATIONAL },
      });
    });
  }

  async reject(id: string, reason: string) {
    await this.findById(id);
    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { status: MaintenanceStatus.REJECTED, observations: reason },
    });
  }

  async cancel(id: string) {
    await this.findById(id);
    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: { status: MaintenanceStatus.CANCELLED },
    });
  }
}
