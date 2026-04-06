import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { EquipmentService } from './equipment.service';
import { CreateEquipmentDto, UpdateEquipmentDto, ChangeEquipmentStatusDto, EquipmentFilters } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, RequestUser } from '../../common/decorators/current-user.decorator';

@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('areaId') areaId?: string,
    @Query('status') status?: string,
    @Query('categoryId') categoryId?: string,
    @Query('locationId') locationId?: string,
    @CurrentUser() user?: RequestUser,
  ) {
    const filters: EquipmentFilters = {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      search,
      areaId,
      status,
      categoryId,
      locationId,
    };
    return this.equipmentService.findAll(filters, user?.sub || '', user?.role || '');
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.findById(id, user?.sub || '', user?.role || '');
  }

  @Get(':id/movements')
  getMovements(@Param('id') id: string, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.getAssignments(id, user?.sub || '', user?.role || '');
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  create(@Body() dto: CreateEquipmentDto, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.create(dto, user?.sub || '', user?.role || '');
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.update(id, dto, user?.sub || '', user?.role || '');
  }

  @Patch(':id/status')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  changeStatus(@Param('id') id: string, @Body() dto: ChangeEquipmentStatusDto, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.changeStatus(id, dto, user?.sub || '', user?.role || '');
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  remove(@Param('id') id: string, @Body('reason') reason?: string, @CurrentUser() user?: RequestUser) {
    return this.equipmentService.decommission(id, reason, user?.sub || '', user?.role || '');
  }
}
