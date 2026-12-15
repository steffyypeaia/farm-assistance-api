
import { Controller, Get } from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ReportsService } from './reports.service';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('dashboard')
  @RequirePermission('reports:read')
  @ApiOperation({
    summary: 'Get dashboard summary',
    description:
      'Retrieves summary information and statistics displayed on the system dashboard.',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard summary successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view reports.',
  })
  getDashboardSummary() {
    return this.service.getDashboardSummary();
  }

  @Get('requests-by-program')
  @RequirePermission('reports:read')
  @ApiOperation({
    summary: 'Get requests by program report',
    description:
      'Retrieves assistance request statistics grouped by assistance program.',
  })
  @ApiResponse({
    status: 200,
    description: 'Requests by program report successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view reports.',
  })
  getRequestsByProgram() {
    return this.service.getRequestsByProgram();
  }

  @Get('inventory')
  @RequirePermission('reports:read')
  @ApiOperation({
    summary: 'Get inventory report',
    description:
      'Retrieves inventory information, including supply item stock details.',
  })
  @ApiResponse({
    status: 200,
    description: 'Inventory report successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view reports.',
  })
  getInventoryReport() {
    return this.service.getInventoryReport();
  }

  @Get('distributions')
  @RequirePermission('reports:read')
  @ApiOperation({
    summary: 'Get distributions report',
    description:
      'Retrieves distribution statistics and records for reporting purposes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Distributions report successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view reports.',
  })
  getDistributionsReport() {
    return this.service.getDistributionsReport();
  }
}
