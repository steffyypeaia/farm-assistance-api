
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { AuditLogsService } from './audit-logs.service';
import { RequirePermission } from '../auth/decorators';

@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly service: AuditLogsService) {}

  @Get()
  @RequirePermission('audit-logs:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('audit-logs:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
