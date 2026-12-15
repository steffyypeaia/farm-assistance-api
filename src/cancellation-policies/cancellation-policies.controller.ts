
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

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CancellationPoliciesService } from './cancellation-policies.service';
import { CreateCancellationPolicyDto } from './dto/create-cancellation-policy.dto';
import { UpdateCancellationPolicyDto } from './dto/update-cancellation-policy.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: { id: number; role: string };
}

@ApiTags('Cancellation Policies')
@ApiBearerAuth()
@Controller('cancellation-policies')
export class CancellationPoliciesController {
  constructor(private readonly service: CancellationPoliciesService) {}

  @Post()
  @RequirePermission('cancellation-policies:create')
  @ApiOperation({
    summary: 'Create a cancellation policy',
    description:
      'Creates a new cancellation policy. The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Cancellation policy successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid cancellation policy details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create cancellation policies.',
  })
  create(
    @Body() dto: CreateCancellationPolicyDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('cancellation-policies:read')
  @ApiOperation({
    summary: 'Get all cancellation policies',
    description: 'Retrieves all cancellation policies recorded in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Cancellation policies successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view cancellation policies.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('cancellation-policies:read')
  @ApiOperation({
    summary: 'Get a cancellation policy by ID',
    description: 'Retrieves a specific cancellation policy using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Cancellation policy ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Cancellation policy successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cancellation policy not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view cancellation policies.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('cancellation-policies:update')
  @ApiOperation({
    summary: 'Update a cancellation policy',
    description: 'Updates an existing cancellation policy.',
  })
  @ApiParam({
    name: 'id',
    description: 'Cancellation policy ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Cancellation policy successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid cancellation policy details.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cancellation policy not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update cancellation policies.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCancellationPolicyDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('cancellation-policies:delete')
  @ApiOperation({
    summary: 'Delete a cancellation policy',
    description:
      'Removes or deactivates a cancellation policy according to the service implementation.',
  })
  @ApiParam({
    name: 'id',
    description: 'Cancellation policy ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Cancellation policy successfully removed.',
  })
  @ApiResponse({
    status: 404,
    description: 'Cancellation policy not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to delete cancellation policies.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.remove(id, req.user.id);
  }
}
