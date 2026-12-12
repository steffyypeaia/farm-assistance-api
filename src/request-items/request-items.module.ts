
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RequestItemsController } from './request-items.controller';
import { RequestItemsService } from './request-items.service';

@Module({
  imports: [PrismaModule],
  controllers: [RequestItemsController],
  providers: [RequestItemsService],
  exports: [RequestItemsService],
})
export class RequestItemsModule {}
