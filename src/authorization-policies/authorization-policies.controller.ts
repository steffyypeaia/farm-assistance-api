
import {
  Controller,
  Get,
  Patch,
  Body,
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

import { AuthorizationPoliciesService } from './authorization-policies.service';
import { UpdateAuthorizationPolicyDto } from './dto/update-authorization-policy.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Authorization Policies')
@ApiBearerAuth()
@Controller('authorization-policies')
export class AuthorizationPoliciesController {
  constructor(private readonly service: AuthorizationPoliciesService) {}

  @Get()
  @RequirePermission('authorization-policies:read')
  @ApiOperation({
    summary: 'Get all authorization policies',
    description: 'Retrieves all authorization policies configured in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Authorization policies successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view authorization policies.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('authorization-policies:read')
  @ApiOperation({
    summary: 'Get an authorization policy by ID',
    description: 'Retrieves a specific authorization policy using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Authorization policy ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Authorization policy successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Authorization policy not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view authorization policies.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('authorization-policies:update')
  @ApiOperation({
    summary: 'Update an authorization policy',
    description: 'Updates an existing authorization policy.',
  })
  @ApiParam({
    name: 'id',
    description: 'Authorization policy ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Authorization policy successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid authorization policy details.',
  })
  @ApiResponse({
    status: 404,
    description: 'Authorization policy not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update authorization policies.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAuthorizationPolicyDto,
  ) {
    return this.service.update(id, dto);
  }
}
