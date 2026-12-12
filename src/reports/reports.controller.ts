
import { Controller, Get } from '@nestjs/common';

import { ReportsService } from './reports.service';
import { RequirePermission } from '../auth/decorators';

@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('dashboard')
  @RequirePermission('reports:read')
  getDashboardSummary() {
    return this.service.getDashboardSummary();
  }

  @Get('requests-by-program')
  @RequirePermission('reports:read')
  getRequestsByProgram() {
    return this.service.getRequestsByProgram();
  }

  @Get('inventory')
  @RequirePermission('reports:read')
  getInventoryReport() {
    return this.service.getInventoryReport();
  }

  @Get('distributions')
  @RequirePermission('reports:read')
  getDistributionsReport() {
    return this.service.getDistributionsReport();
  }
}
