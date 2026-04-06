import { Controller, Get, Query, Param } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AuditService } from './audit.service';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('audit')
@Roles(RoleName.ADMIN, RoleName.AUDITOR)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  findAll(
    @Query('userId') userId?: string,
    @Query('entityType') entityType?: string,
    @Query('action') action?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.auditService.findAll({ userId, entityType, action, from, to, page, limit });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.auditService.findById(id);
  }
}
