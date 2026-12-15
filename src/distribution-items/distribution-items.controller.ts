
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

import { DistributionItemsService } from './distribution-items.service';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Distribution Items')
@ApiBearerAuth()
@Controller('distribution-items')
export class DistributionItemsController {
  constructor(private readonly service: DistributionItemsService) {}

  @Get()
  @RequirePermission('distributions:read')
  @ApiOperation({
    summary: 'Get all distribution items',
    description:
      'Retrieves the items associated with assistance distribution records.',
  })
  @ApiResponse({
    status: 200,
    description: 'Distribution items successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view distribution items.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('distributions:read')
  @ApiOperation({
    summary: 'Get a distribution item by ID',
    description:
      'Retrieves a specific distribution item using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Distribution item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Distribution item successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Distribution item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view distribution items.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
