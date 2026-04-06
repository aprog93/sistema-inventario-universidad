import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AssignmentsService } from './assignments.service';
import { TransferEquipmentDto } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, RequestUser } from '../../common/decorators/current-user.decorator';

@Controller('equipment/:equipmentId/transfer')
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  transfer(@Param('equipmentId') equipmentId: string, @Body() dto: TransferEquipmentDto, @CurrentUser() user?: RequestUser) {
    return this.assignmentsService.transfer(equipmentId, dto, user?.sub || '');
  }
}

@Controller('assignments')
export class AssignmentsListController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Get()
  findAll(@Query('equipmentId') equipmentId?: string, @CurrentUser() user?: RequestUser) {
    if (equipmentId) {
      return this.assignmentsService.findByEquipment(equipmentId, user?.sub || '', user?.role || '');
    }
    return this.assignmentsService.findAll(user?.sub || '', user?.role || '');
  }
}
