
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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { DistributionsService } from './distributions.service';
import { CreateDistributionDto } from './dto/create-distribution.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: { id: number; role: string };
}

@ApiTags('Distributions')
@ApiBearerAuth()
@Controller('distributions')
export class DistributionsController {
  constructor(private readonly service: DistributionsService) {}

  @Post()
  @RequirePermission('distributions:create')
  @ApiOperation({
    summary: 'Create a distribution',
    description:
      'Creates a new assistance distribution record using the supplied details. ' +
      'The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Distribution successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid distribution details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create distributions.',
  })
  create(
    @Body() dto: CreateDistributionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('distributions:read')
  @ApiOperation({
    summary: 'Get all distributions',
    description: 'Retrieves the distribution records available in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Distribution records successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view distributions.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('distributions:read')
  @ApiOperation({
    summary: 'Get a distribution by ID',
    description: 'Retrieves a specific distribution record using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Distribution record ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Distribution record successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Distribution record not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view distributions.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id/verify-authorization')
  @RequirePermission('distributions:verify')
  @ApiOperation({
    summary: 'Verify distribution authorization',
    description:
      'Verifies the authorization for a distribution. ' +
      'The authenticated user is recorded as the verifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'Distribution record ID to verify',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Distribution authorization successfully verified.',
  })
  @ApiResponse({
    status: 400,
    description: 'Distribution cannot be verified in its current state.',
  })
  @ApiResponse({
    status: 404,
    description: 'Distribution record not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to verify distributions.',
  })
  verifyAuthorization(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.verifyAuthorization(id, req.user.id);
  }
}
