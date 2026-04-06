import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';

interface AuditFilters {
  userId?: string;
  entityType?: string;
  action?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: AuditFilters) {
    const { userId, entityType, action, from, to, page = 1, limit = 50 } = filters;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      ...(userId && { user_id: userId }),
      ...(entityType && { entity_type: entityType }),
      ...(action && { action }),
      ...(from && { created_at: { gte: new Date(from) } }),
      ...(to && { created_at: { lte: new Date(to) } }),
    };

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        where,
        include: { user: { select: { email: true } } },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: data.map((log) => ({
        ...log,
        user_email: log.user?.email || null,
      })),
      meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const log = await this.prisma.auditLog.findUnique({
      where: { id },
      include: { user: { select: { email: true } } },
    });
    if (!log) throw new NotFoundException('Registro de auditoría no encontrado');
    return { ...log, user_email: log.user?.email || null };
  }
}
