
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

import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Suppliers')
@ApiBearerAuth()
@Controller('suppliers')
export class SuppliersController {
  constructor(
    private readonly suppliersService: SuppliersService,
  ) {}

  @Post()
  @RequirePermission('suppliers:create')
  @ApiOperation({
    summary: 'Create a supplier',
    description:
      'Registers a new agricultural supplier. The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Supplier successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid supplier details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create suppliers.',
  })
  create(
    @Body() dto: CreateSupplierDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('suppliers:read')
  @ApiOperation({
    summary: 'Get all suppliers',
    description: 'Retrieves all suppliers registered in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Suppliers successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view suppliers.',
  })
  findAll() {
    return this.suppliersService.findAll();
  }

  @Get(':id')
  @RequirePermission('suppliers:read')
  @ApiOperation({
    summary: 'Get a supplier by ID',
    description: 'Retrieves a specific supplier using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supplier ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supplier successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supplier not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view suppliers.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.suppliersService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('suppliers:update')
  @ApiOperation({
    summary: 'Update a supplier',
    description: 'Updates the details of an existing supplier.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supplier ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supplier successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid supplier details.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supplier not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to update suppliers.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @RequirePermission('suppliers:delete')
  @ApiOperation({
    summary: 'Delete a supplier',
    description:
      'Removes or deactivates a supplier according to the service implementation.',
  })
  @ApiParam({
    name: 'id',
    description: 'Supplier ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Supplier successfully removed.',
  })
  @ApiResponse({
    status: 404,
    description: 'Supplier not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to delete suppliers.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.suppliersService.remove(id, req.user.id);
  }
}
