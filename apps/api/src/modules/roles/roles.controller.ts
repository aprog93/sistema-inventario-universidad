import { Controller, Get } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { RolesService } from './roles.service';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.AUDITOR)
  findAll() {
    return this.rolesService.findAll();
  }
}
