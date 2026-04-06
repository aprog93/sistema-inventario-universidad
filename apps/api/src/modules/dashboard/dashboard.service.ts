import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [total, operational, defective, underRepair, onLoan, decommissioned, activeLoans, overdueLoans, pendingMaintenance] =
      await Promise.all([
        this.prisma.equipment.count({ where: { status: { not: 'DECOMMISSIONED' } } }),
        this.prisma.equipment.count({ where: { status: 'OPERATIONAL' } }),
        this.prisma.equipment.count({ where: { status: 'DEFECTIVE' } }),
        this.prisma.equipment.count({ where: { status: 'UNDER_REPAIR' } }),
        this.prisma.equipment.count({ where: { status: 'ON_LOAN' } }),
        this.prisma.equipment.count({ where: { status: 'DECOMMISSIONED' } }),
        this.prisma.equipmentLoan.count({ where: { status: 'ACTIVE' } }),
        this.prisma.equipmentLoan.count({
          where: {
            AND: [
              { status: { not: 'RETURNED' } },
              { expected_return_date: { lt: new Date() } },
            ],
          },
        }),
        this.prisma.maintenanceRequest.count({ where: { status: 'PENDING' } }),
      ]);

    const recentActivity = await this.prisma.auditLog.findMany({
      take: 10,
      include: { user: { select: { email: true } } },
      orderBy: { created_at: 'desc' },
    });

    return {
      metrics: {
        total_equipment: total,
        operational,
        defective,
        under_repair: underRepair,
        on_loan: onLoan,
        decommissioned,
        active_loans: activeLoans,
        overdue_loans: overdueLoans,
        pending_maintenance: pendingMaintenance,
      },
      recent_activity: recentActivity.map((log) => ({
        action: log.action,
        user: log.user?.email || 'system',
        entity_type: log.entity_type,
        timestamp: log.created_at.toISOString(),
      })),
      generated_at: new Date().toISOString(),
    };
  }
}
