import { Controller, Get, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { ReportsService } from './reports.service';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('reports')
@Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH, RoleName.AUDITOR)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('inventory-by-area')
  inventoryByArea(@Query('areaId') areaId?: string) {
    return this.reportsService.inventoryByArea(areaId);
  }

  @Get('defective-equipment')
  defectiveEquipment() {
    return this.reportsService.defectiveEquipment();
  }

  @Get('equipment-aging')
  equipmentAging() {
    return this.reportsService.equipmentAging();
  }

  @Get('maintenance-status')
  maintenanceStatus() {
    return this.reportsService.maintenanceStatus();
  }

  @Get('active-loans')
  activeLoans() {
    return this.reportsService.activeLoans();
  }

  @Get('summary')
  summary() {
    return this.reportsService.summary();
  }
}
