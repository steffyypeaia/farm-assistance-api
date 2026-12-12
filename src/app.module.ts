
import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

import { UsersModule } from './users/users.module';
import { AuthorizationPoliciesModule } from './authorization-policies/authorization-policies.module';

import { FarmersModule } from './farmers/farmers.module';
import { BarangaysModule } from './barangays/barangays.module';

import { AssistanceProgramsModule } from './assistance-programs/assistance-programs.module';
import { AssistanceRequestsModule } from './assistance-requests/assistance-requests.module';
import { RequestItemsModule } from './request-items/request-items.module';

import { SupplyItemsModule } from './supply-items/supply-items.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { StockMovementsModule } from './stock-movements/stock-movements.module';

import { DistributionsModule } from './distributions/distributions.module';
import { DistributionItemsModule } from './distribution-items/distribution-items.module';

import { FeedbackModule } from './feedback/feedback.module';
import { CancellationPoliciesModule } from './cancellation-policies/cancellation-policies.module';

import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { ReportsModule } from './reports/reports.module';
import { EligibilityModule } from './eligibility/eligibility.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,

    UsersModule,
    AuthorizationPoliciesModule,

    FarmersModule,
    BarangaysModule,

    AssistanceProgramsModule,
    AssistanceRequestsModule,
    RequestItemsModule,

    SupplyItemsModule,
    SuppliersModule,
    StockMovementsModule,

    DistributionsModule,
    DistributionItemsModule,

    FeedbackModule,
    CancellationPoliciesModule,

    AuditLogsModule,
    ReportsModule,
    EligibilityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
