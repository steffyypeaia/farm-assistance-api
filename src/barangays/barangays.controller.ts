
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

import { BarangaysService } from './barangays.service';
import { CreateBarangayDto } from './dto/create-barangay.dto';
import { UpdateBarangayDto } from './dto/update-barangay.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Barangays')
@ApiBearerAuth()
@Controller('barangays')
export class BarangaysController {
  constructor(
    private readonly barangaysService: BarangaysService,
  ) {}

  // CREATE
  @Post()
  @RequirePermission('barangays:create')
  @ApiOperation({
    summary: 'Create a barangay',
    description:
      'Registers a new barangay. The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Barangay successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid barangay details or a barangay with the same name already exists in the municipality.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create barangays.',
  })
  create(
    @Body() dto: CreateBarangayDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @RequirePermission('barangays:read')
  @ApiOperation({
    summary: 'Get all barangays',
    description: 'Retrieves all barangays registered in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Barangays successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view barangays.',
  })
  findAll() {
    return this.barangaysService.findAll();
  }

  // READ ONE
  @Get(':id')
  @RequirePermission('barangays:read')
  @ApiOperation({
    summary: 'Get a barangay by ID',
    description: 'Retrieves a specific barangay using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Barangay ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Barangay successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Barangay not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view barangays.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.barangaysService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @RequirePermission('barangays:update')
  @ApiOperation({
    summary: 'Update a barangay',
    description: 'Updates the details of an existing barangay.',
  })
  @ApiParam({
    name: 'id',
    description: 'Barangay ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Barangay successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid barangay details or duplicate barangay name.',
  })
  @ApiResponse({
    status: 404,
    description: 'Barangay not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update barangays.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBarangayDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.update(
      id,
      dto,
      req.user.id,
    );
  }

  // DELETE
  @Delete(':id')
  @RequirePermission('barangays:delete')
  @ApiOperation({
    summary: 'Delete a barangay',
    description: 'Removes or deactivates a barangay according to the service implementation.',
  })
  @ApiParam({
    name: 'id',
    description: 'Barangay ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Barangay successfully removed.',
  })
  @ApiResponse({
    status: 404,
    description: 'Barangay not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to delete barangays.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.barangaysService.remove(id, req.user.id);
  }
}
