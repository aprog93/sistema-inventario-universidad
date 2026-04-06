import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async inventoryByArea(areaId?: string) {
    const areas = await this.prisma.area.findMany({
      where: areaId ? { id: areaId, is_active: true } : { is_active: true },
      include: {
        _count: {
          select: {
            equipment: {
              where: { status: { not: 'DECOMMISSIONED' } },
            },
          },
        },
        equipment: {
          where: { status: { not: 'DECOMMISSIONED' } },
          select: { status: true },
        },
      },
    });

    return areas.map((area) => {
      const byStatus: Record<string, number> = {};
      area.equipment.forEach((eq) => {
        byStatus[eq.status] = (byStatus[eq.status] || 0) + 1;
      });
      return {
        area: area.name,
        type: area.type,
        code: area.code,
        total: area._count.equipment,
        ...byStatus,
      };
    });
  }

  async defectiveEquipment() {
    const equipment = await this.prisma.equipment.findMany({
      where: {
        status: { in: ['DEFECTIVE', 'UNDER_REPAIR'] },
      },
      include: {
        area: true,
        category: true,
      },
      orderBy: { updated_at: 'desc' },
    });

    return equipment.map((eq) => ({
      ...eq,
      days_in_status: Math.floor((Date.now() - new Date(eq.updated_at).getTime()) / (1000 * 60 * 60 * 24)),
    }));
  }

  async equipmentAging() {
    const equipment = await this.prisma.equipment.findMany({
      where: {
        purchase_date: { not: null },
        status: { not: 'DECOMMISSIONED' },
      },
      select: { purchase_date: true },
    });

    const now = new Date();
    const ranges = {
      '0-1 año': 0,
      '1-3 años': 0,
      '3-5 años': 0,
      '5+ años': 0,
    };

    equipment.forEach((eq) => {
      const years = (now.getTime() - new Date(eq.purchase_date!).getTime()) / (1000 * 60 * 60 * 24 * 365);
      if (years <= 1) ranges['0-1 año']++;
      else if (years <= 3) ranges['1-3 años']++;
      else if (years <= 5) ranges['3-5 años']++;
      else ranges['5+ años']++;
    });

    return Object.entries(ranges).map(([range, count]) => ({ range, count }));
  }

  async maintenanceStatus() {
    const counts = await this.prisma.maintenanceRequest.groupBy({
      by: ['status'],
      _count: true,
    });

    return counts.map((c) => ({ status: c.status, count: c._count }));
  }

  async activeLoans() {
    return this.prisma.equipmentLoan.findMany({
      where: { status: { in: ['ACTIVE', 'OVERDUE'] } },
      include: { equipment: true, creator: true },
    });
  }

  async summary() {
    const [total, operational, defective, underRepair, onLoan, decommissioned, activeLoans, pendingMaintenance] =
      await Promise.all([
        this.prisma.equipment.count({ where: { status: { not: 'DECOMMISSIONED' } } }),
        this.prisma.equipment.count({ where: { status: 'OPERATIONAL' } }),
        this.prisma.equipment.count({ where: { status: 'DEFECTIVE' } }),
        this.prisma.equipment.count({ where: { status: 'UNDER_REPAIR' } }),
        this.prisma.equipment.count({ where: { status: 'ON_LOAN' } }),
        this.prisma.equipment.count({ where: { status: 'DECOMMISSIONED' } }),
        this.prisma.equipmentLoan.count({ where: { status: 'ACTIVE' } }),
        this.prisma.maintenanceRequest.count({ where: { status: 'PENDING' } }),
      ]);

    return {
      total,
      operational,
      defective,
      under_repair: underRepair,
      on_loan: onLoan,
      decommissioned,
      active_loans: activeLoans,
      pending_maintenance: pendingMaintenance,
    };
  }
}
