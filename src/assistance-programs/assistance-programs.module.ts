
import { Module } from '@nestjs/common';

import { AssistanceProgramsController } from './assistance-programs.controller';
import { AssistanceProgramsService } from './assistance-programs.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AssistanceProgramsController],
  providers: [AssistanceProgramsService],
  exports: [AssistanceProgramsService],
})
export class AssistanceProgramsModule {}
