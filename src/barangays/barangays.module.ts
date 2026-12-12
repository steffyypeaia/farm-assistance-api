
import { Module } from '@nestjs/common';

import { BarangaysController } from './barangays.controller';
import { BarangaysService } from './barangays.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BarangaysController],
  providers: [BarangaysService],
  exports: [BarangaysService],
})
export class BarangaysModule {}
