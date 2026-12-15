
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { AuditLogsService } from './audit-logs.service';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly service: AuditLogsService) {}

  @Get()
  @RequirePermission('audit-logs:read')
  @ApiOperation({
    summary: 'Get all audit logs',
    description:
      'Retrieves the audit trail of system activities, including recorded user actions.',
  })
  @ApiResponse({
    status: 200,
    description: 'Audit logs successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view audit logs.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('audit-logs:read')
  @ApiOperation({
    summary: 'Get an audit log by ID',
    description:
      'Retrieves a specific audit log entry using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Audit log ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Audit log successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Audit log not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view audit logs.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
