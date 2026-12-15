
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
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { FarmersService } from './farmers.service';
import { CreateFarmerDto } from './dto/create-farmer.dto';
import { UpdateFarmerDto } from './dto/update-farmer.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Farmers')
@ApiBearerAuth()
@Controller('farmers')
export class FarmersController {
  constructor(private readonly farmersService: FarmersService) {}

  // CREATE FARMER
  @Post()
  @RequirePermission('farmers:create')
  @ApiOperation({
    summary: 'Register a new farmer',
    description:
      'Registers a new farmer in the Farm Assistance System. Requires the farmers:create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'Farmer successfully registered.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid farmer information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 409,
    description: 'Farmer record conflicts with existing information.',
  })
  create(
    @Body() dto: CreateFarmerDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.create(dto, req.user.id);
  }

  // GET ALL FARMERS
  @Get()
  @RequirePermission('farmers:read')
  @ApiOperation({
    summary: 'Get all farmers',
    description:
      'Retrieves the list of registered farmers in the system. Requires the farmers:read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'Farmers successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  findAll() {
    return this.farmersService.findAll();
  }

  // GET FARMER BY ID
  @Get(':id')
  @RequirePermission('farmers:read')
  @ApiOperation({
    summary: 'Get farmer by ID',
    description:
      'Retrieves the details of a specific farmer using their farmer ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Farmer ID',
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farmer not found.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.farmersService.findOne(id);
  }

  // UPDATE FARMER
  @Patch(':id')
  @RequirePermission('farmers:update')
  @ApiOperation({
    summary: 'Update farmer information',
    description:
      'Updates the information of an existing farmer. Requires the farmers:update permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Farmer ID to update',
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid farmer information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farmer not found.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFarmerDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.update(id, dto, req.user.id);
  }

  // DELETE FARMER (SOFT DELETE)
  @Delete(':id')
  @RequirePermission('farmers:delete')
  @ApiOperation({
    summary: 'Delete farmer',
    description:
      'Performs a soft delete of a farmer record. Requires the farmers:delete permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Farmer ID to delete',
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer successfully deactivated or soft-deleted.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Farmer not found.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number } },
  ) {
    return this.farmersService.remove(id, req.user.id);
  }
}
