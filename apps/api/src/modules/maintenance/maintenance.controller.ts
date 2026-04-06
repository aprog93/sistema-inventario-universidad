import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceDto, UpdateMaintenanceDto, AssignMaintenanceDto, CompleteMaintenanceDto } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, RequestUser } from '../../common/decorators/current-user.decorator';

@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('assignedTo') assignedTo?: string,
    @Query('areaId') areaId?: string,
    @Query('requestedBy') requestedBy?: string,
    @CurrentUser() user?: RequestUser,
  ) {
    return this.maintenanceService.findAll(status, assignedTo, areaId, requestedBy, user?.sub || '', user?.role || '');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.maintenanceService.findById(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  create(@Body() dto: CreateMaintenanceDto, @CurrentUser() user?: RequestUser) {
    return this.maintenanceService.create(dto, user?.sub || '');
  }

  @Patch(':id/approve')
  @Roles(RoleName.ADMIN)
  approve(@Param('id') id: string) {
    return this.maintenanceService.approve(id);
  }

  @Patch(':id/assign')
  @Roles(RoleName.ADMIN)
  assign(@Param('id') id: string, @Body() dto: AssignMaintenanceDto) {
    return this.maintenanceService.assign(id, dto);
  }

  @Patch(':id/start')
  @Roles(RoleName.ADMIN, RoleName.TECH)
  start(@Param('id') id: string) {
    return this.maintenanceService.start(id);
  }

  @Patch(':id/complete')
  @Roles(RoleName.ADMIN, RoleName.TECH)
  complete(@Param('id') id: string, @Body() dto: CompleteMaintenanceDto) {
    return this.maintenanceService.complete(id, dto);
  }

  @Patch(':id/reject')
  @Roles(RoleName.ADMIN)
  reject(@Param('id') id: string, @Body('reason') reason: string) {
    return this.maintenanceService.reject(id, reason);
  }

  @Patch(':id/cancel')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  cancel(@Param('id') id: string) {
    return this.maintenanceService.cancel(id);
  }
}
