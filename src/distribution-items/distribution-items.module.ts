
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { DistributionItemsController } from './distribution-items.controller';
import { DistributionItemsService } from './distribution-items.service';

@Module({
  imports: [PrismaModule],
  controllers: [DistributionItemsController],
  providers: [DistributionItemsService],
  exports: [DistributionItemsService],
})
export class DistributionItemsModule {}
