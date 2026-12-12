
import { Module } from '@nestjs/common';

import { FarmersController } from './farmers.controller';
import { FarmersService } from './farmers.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [FarmersController],
  providers: [FarmersService],
  exports: [FarmersService],
})
export class FarmersModule {}
