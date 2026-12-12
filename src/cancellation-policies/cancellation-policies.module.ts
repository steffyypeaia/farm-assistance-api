
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CancellationPoliciesController } from './cancellation-policies.controller';
import { CancellationPoliciesService } from './cancellation-policies.service';

@Module({
  imports: [PrismaModule],
  controllers: [CancellationPoliciesController],
  providers: [CancellationPoliciesService],
  exports: [CancellationPoliciesService],
})
export class CancellationPoliciesModule {}
