import { Module } from '@nestjs/common';
import { AssignmentsController, AssignmentsListController } from './assignments.controller';
import { AssignmentsService } from './assignments.service';

@Module({
  controllers: [AssignmentsController, AssignmentsListController],
  providers: [AssignmentsService],
  exports: [AssignmentsService],
})
export class AssignmentsModule {}
