import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { LocationsService } from './locations.service';
import { CreateLocationDto, UpdateLocationDto } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get()
  findAll(@Query('areaId') areaId?: string) {
    return this.locationsService.findAll(areaId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.locationsService.findById(id);
  }

  @Post()
  @Roles(RoleName.ADMIN)
  create(@Body() dto: CreateLocationDto) {
    return this.locationsService.create(dto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateLocationDto) {
    return this.locationsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  remove(@Param('id') id: string) {
    return this.locationsService.remove(id);
  }
}
