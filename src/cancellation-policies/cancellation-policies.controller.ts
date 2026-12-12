
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';

import { Request } from 'express';
import { CancellationPoliciesService } from './cancellation-policies.service';
import { CreateCancellationPolicyDto } from './dto/create-cancellation-policy.dto';
import { UpdateCancellationPolicyDto } from './dto/update-cancellation-policy.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: { id: number; role: string };
}

@Controller('cancellation-policies')
export class CancellationPoliciesController {
  constructor(private readonly service: CancellationPoliciesService) {}

  @Post()
  @RequirePermission('cancellation-policies:create')
  create(
    @Body() dto: CreateCancellationPolicyDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('cancellation-policies:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('cancellation-policies:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('cancellation-policies:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCancellationPolicyDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('cancellation-policies:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.remove(id, req.user.id);
  }
}
