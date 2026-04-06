import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { LoansService } from './loans.service';
import { CreateLoanDto, ReturnLoanDto } from '@inventario/shared';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, RequestUser } from '../../common/decorators/current-user.decorator';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  findAll(@Query('status') status?: string, @CurrentUser() user?: RequestUser) {
    return this.loansService.findAll(status, user?.sub || '', user?.role || '');
  }

  @Get('active')
  findActive(@CurrentUser() user?: RequestUser) {
    return this.loansService.findActive(user?.sub || '', user?.role || '');
  }

  @Get('overdue')
  findOverdue(@CurrentUser() user?: RequestUser) {
    return this.loansService.findOverdue(user?.sub || '', user?.role || '');
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  create(@Body() dto: CreateLoanDto, @CurrentUser() user?: RequestUser) {
    return this.loansService.create(dto, user?.sub || '');
  }

  @Post(':id/return')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  returnLoan(@Param('id') id: string, @Body() dto?: ReturnLoanDto) {
    return this.loansService.returnLoan(id, dto);
  }

  @Post(':id/extend')
  @Roles(RoleName.ADMIN, RoleName.DEPT_HEAD, RoleName.LAB_TECH)
  extend(@Param('id') id: string, @Body('new_date') newDate: string) {
    return this.loansService.extend(id, newDate);
  }
}
