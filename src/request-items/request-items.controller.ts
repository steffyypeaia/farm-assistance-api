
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

import { RequestItemsService } from './request-items.service';
import { CreateRequestItemDto } from './dto/create-request-item.dto';
import { UpdateRequestItemDto } from './dto/update-request-item.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Request Items')
@ApiBearerAuth()
@Controller('request-items')
export class RequestItemsController {
  constructor(private readonly service: RequestItemsService) {}

  @Post()
  @RequirePermission('requests:create')
  @ApiOperation({
    summary: 'Create a request item',
    description:
      'Adds an item to an assistance request. The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Request item successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request item details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create request items.',
  })
  create(
    @Body() dto: CreateRequestItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('requests:read')
  @ApiOperation({
    summary: 'Get all request items',
    description: 'Retrieves the request items recorded in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Request items successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view request items.',
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @RequirePermission('requests:read')
  @ApiOperation({
    summary: 'Get a request item by ID',
    description: 'Retrieves a specific request item using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Request item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Request item successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Request item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view request items.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('requests:update')
  @ApiOperation({
    summary: 'Update a request item',
    description: 'Updates the details of an existing request item.',
  })
  @ApiParam({
    name: 'id',
    description: 'Request item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Request item successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request item details.',
  })
  @ApiResponse({
    status: 404,
    description: 'Request item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update request items.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRequestItemDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('requests:delete')
  @ApiOperation({
    summary: 'Delete a request item',
    description: 'Removes a request item from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'Request item ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Request item successfully removed.',
  })
  @ApiResponse({
    status: 404,
    description: 'Request item not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to delete request items.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.service.remove(id, req.user.id);
  }
}
