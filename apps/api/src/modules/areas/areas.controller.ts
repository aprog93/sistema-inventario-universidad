import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AreasService } from './areas.service';
import { CreateAreaDto, UpdateAreaDto } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('areas')
export class AreasController {
  constructor(private readonly areasService: AreasService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('type') type?: 'DEPARTMENT' | 'LAB') {
    return this.areasService.findAll(search, type);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.areasService.findById(id);
  }

  @Post()
  @Roles(RoleName.ADMIN)
  create(@Body() dto: CreateAreaDto) {
    return this.areasService.create(dto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateAreaDto) {
    return this.areasService.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN)
  remove(@Param('id') id: string) {
    return this.areasService.remove(id);
  }
}
