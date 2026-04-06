import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { LoanStatus as PrismaLoanStatus, RoleName } from '@prisma/client';
import { CreateLoanDto, ReturnLoanDto } from '@inventario/shared';
import { LoanStatus, EquipmentStatus } from '@inventario/shared';

@Injectable()
export class LoansService {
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

  async findAll(status?: string, actorUserId?: string, actorRole?: string) {
    let scopedWhere: Record<string, unknown> = status ? { status: status as PrismaLoanStatus } : {};

    if (actorUserId && actorRole && actorRole !== RoleName.ADMIN && actorRole !== RoleName.AUDITOR) {
      const actor = await this.getActor(actorUserId);
      if (actor.role.name === RoleName.DEPT_HEAD || actor.role.name === RoleName.LAB_TECH) {
        scopedWhere = { ...scopedWhere, equipment: { area_id: actor.area_id || '__sin-area__' } };
      } else if (actor.role.name === RoleName.TECH) {
        scopedWhere = { ...scopedWhere, created_by: actor.id };
      }
    }

    return this.prisma.equipmentLoan.findMany({
      where: scopedWhere,
      include: { equipment: { include: { area: true } }, creator: { include: { role: true, area: true } } },
      orderBy: { created_at: 'desc' },
    });
  }

  async findActive(actorUserId?: string, actorRole?: string) {
    return this.findAll(LoanStatus.ACTIVE, actorUserId, actorRole);
  }

  async findOverdue(actorUserId?: string, actorRole?: string) {
    const loans = await this.findAll(undefined, actorUserId, actorRole);
    return loans.filter((loan) => loan.status !== LoanStatus.RETURNED && new Date(loan.expected_return_date) < new Date());
  }

  async create(dto: CreateLoanDto, creatorUserId: string) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id: dto.equipment_id },
      include: { area: true },
    });
    if (!equipment) throw new NotFoundException('Equipo no encontrado');
    if (equipment.status !== EquipmentStatus.OPERATIONAL) {
      throw new BadRequestException('El equipo debe estar operativo para ser prestado');
    }
    if (!equipment.area) throw new BadRequestException('El equipo debe pertenecer a un área');

    const creator = await this.prisma.user.findUnique({
      where: { id: creatorUserId },
      include: { role: true, area: true },
    });
    if (!creator) throw new NotFoundException('Usuario creador no encontrado');

    const expectedRole = this.expectedResponsibleRole(equipment.area.type);
    const isAdmin = creator.role.name === RoleName.ADMIN;
    const isResponsibleUser = equipment.area.responsible_user_id === creator.id;
    const matchesContextRole = creator.role.name === expectedRole && creator.area_id === equipment.area_id;

    if (!isAdmin && !isResponsibleUser && !matchesContextRole) {
      throw new BadRequestException('El usuario no tiene responsabilidad contextual sobre el área del equipo');
    }

    const startDate = new Date(dto.start_date);
    const expectedReturn = new Date(dto.expected_return_date);
    if (expectedReturn <= startDate) {
      throw new BadRequestException('La fecha de devolución debe ser posterior a la fecha de inicio');
    }

    return this.prisma.$transaction(async (tx) => {
      const loan = await tx.equipmentLoan.create({
        data: {
          equipment_id: dto.equipment_id,
          borrower_name: dto.borrower_name,
          borrower_id: dto.borrower_id,
          borrower_email: dto.borrower_email,
          start_date: startDate,
          expected_return_date: expectedReturn,
          notes: dto.notes,
          created_by: creatorUserId,
        },
        include: { equipment: { include: { area: true } }, creator: { include: { role: true, area: true } } },
      });

      await tx.equipment.update({
        where: { id: dto.equipment_id },
        data: { status: EquipmentStatus.ON_LOAN },
      });

      return loan;
    });
  }

  async returnLoan(id: string, dto?: ReturnLoanDto) {
    const loan = await this.prisma.equipmentLoan.findUnique({ where: { id } });
    if (!loan) throw new NotFoundException('Préstamo no encontrado');
    if (loan.status === LoanStatus.RETURNED) {
      throw new BadRequestException('El préstamo ya fue devuelto');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.equipmentLoan.update({
        where: { id },
        data: {
          status: LoanStatus.RETURNED,
          actual_return_date: dto?.actual_return_date ? new Date(dto.actual_return_date) : new Date(),
        },
      });

      await tx.equipment.update({
        where: { id: loan.equipment_id },
        data: { status: EquipmentStatus.OPERATIONAL },
      });
    });
  }

  async extend(id: string, newDate: string) {
    const loan = await this.prisma.equipmentLoan.findUnique({ where: { id } });
    if (!loan) throw new NotFoundException('Préstamo no encontrado');
    if (loan.status === LoanStatus.RETURNED) {
      throw new BadRequestException('No se puede extender un préstamo devuelto');
    }

    return this.prisma.equipmentLoan.update({
      where: { id },
      data: { expected_return_date: new Date(newDate) },
    });
  }
}
