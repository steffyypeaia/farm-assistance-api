
import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { AuthorizationPoliciesService } from './authorization-policies.service';
import { UpdateAuthorizationPolicyDto } from './dto/update-authorization-policy.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('authorization-policies')
export class AuthorizationPoliciesController {
  constructor(private readonly service: AuthorizationPoliciesService) {}

  @Get()
  @RequirePermission('authorization-policies:read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('authorization-policies:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('authorization-policies:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAuthorizationPolicyDto,
  ) {
    return this.service.update(id, dto);
  }
}
