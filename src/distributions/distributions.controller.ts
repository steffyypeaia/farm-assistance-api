
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Req,
  Patch,
} from '@nestjs/common';

import { Request } from 'express';
import { DistributionsService } from './distributions.service';
import { CreateDistributionDto } from './dto/create-distribution.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: { id: number; role: string };
}

@Controller('distributions')
export class DistributionsController {
  constructor(private readonly service: DistributionsService) {}

  @Post()
  @RequirePermission('distributions:create')
  create(
    @Body() dto: CreateDistributionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('distributions:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('distributions:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id/verify-authorization')
  @RequirePermission('distributions:verify')
  verifyAuthorization(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.verifyAuthorization(id, req.user.id);
  }
}
