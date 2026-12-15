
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

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { SupplyItemsService } from './supply-items.service';
import { CreateSupplyItemDto } from './dto/create-supply-item.dto';
import { UpdateSupplyItemDto } from './dto/update-supply-item.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Supply Items')
@ApiBearerAuth()
@Controller('supply-items')
export class SupplyItemsController {
  constructor(
    private readonly supplyItemsService: SupplyItemsService,
  ) {}

  @Post()
  @RequirePermission('supply-items:create')
  @ApiOperation({
    summary: 'Create a supply item',
    description:
      'Creates a new supply item. The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Supply item successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid supply item details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create supply items.',
  })
  create(
    @Body() dto: CreateSupplyItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('supply-items:read')
  @ApiOperation({
    summary: 'Get all supply items',
    description: 'Retrieves all supply items recorded in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Supply items successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view supply items.',
  })
  findAll() {
    return this.supplyItemsService.findAll();
  }

  @Get(':id')
  @RequirePermission('supply-items:read')
  @ApiOperation({
    summary: 'Get a supply item by ID',
    description: 'Retrieves a specific supply item using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supply item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supply item successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supply item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view supply items.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.supplyItemsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('supply-items:update')
  @ApiOperation({
    summary: 'Update a supply item',
    description: 'Updates the details of an existing supply item.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supply item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supply item successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid supply item details.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supply item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update supply items.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplyItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.update(
      id,
      dto,
      req.user.id,
    );
  }

  @Delete(':id')
  @RequirePermission('supply-items:delete')
  @ApiOperation({
    summary: 'Delete a supply item',
    description: 'Removes or deactivates a supply item according to the service implementation.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supply item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supply item successfully removed.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supply item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to delete supply items.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.supplyItemsService.remove(id, req.user.id);
  }
}
