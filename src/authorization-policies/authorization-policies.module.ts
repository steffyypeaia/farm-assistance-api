
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthorizationPoliciesController } from './authorization-policies.controller';
import { AuthorizationPoliciesService } from './authorization-policies.service';

@Module({
  imports: [PrismaModule],
  controllers: [AuthorizationPoliciesController],
  providers: [AuthorizationPoliciesService],
  exports: [AuthorizationPoliciesService],
})
export class AuthorizationPoliciesModule {}
