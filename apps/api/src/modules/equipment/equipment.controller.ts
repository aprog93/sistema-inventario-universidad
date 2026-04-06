import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { EquipmentService } from './equipment.service';
import { CreateEquipmentDto, UpdateEquipmentDto, ChangeEquipmentStatusDto, EquipmentFilters } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  findAll(@Query() filters: EquipmentFilters) {
    return this.equipmentService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.equipmentService.findById(id);
  }

  @Get(':id/movements')
  getMovements(@Param('id') id: string) {
    return this.equipmentService.getAssignments(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  create(@Body() dto: CreateEquipmentDto) {
    return this.equipmentService.create(dto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto) {
    return this.equipmentService.update(id, dto);
  }

  @Patch(':id/status')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  changeStatus(@Param('id') id: string, @Body() dto: ChangeEquipmentStatusDto) {
    return this.equipmentService.changeStatus(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  remove(@Param('id') id: string, @Body('reason') reason?: string) {
    return this.equipmentService.decommission(id, reason);
  }
}
