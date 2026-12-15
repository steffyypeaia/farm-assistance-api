
import {
  Controller,
  Get,
  Post,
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

import { StockMovementsService } from './stock-movements.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: string;
  };
}

@ApiTags('Stock Movements')
@ApiBearerAuth()
@Controller('stock-movements')
export class StockMovementsController {
  constructor(
    private readonly stockMovementsService: StockMovementsService,
  ) {}

  @Post()
  @RequirePermission('stock-movements:create')
  @ApiOperation({
    summary: 'Create a stock movement',
    description:
      'Records a stock movement for a supply item. ' +
      'The authenticated user is recorded as the creator.',
  })
  @ApiResponse({
    status: 201,
    description: 'Stock movement successfully recorded.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid stock movement details or insufficient stock.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create stock movements.',
  })
  @ApiResponse({
    status: 404,
    description: 'Related supply item not found.',
  })
  create(
    @Body() dto: CreateStockMovementDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.stockMovementsService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('stock-movements:read')
  @ApiOperation({
    summary: 'Get all stock movements',
    description:
      'Retrieves the recorded stock movements, including stock activity history.',
  })
  @ApiResponse({
    status: 200,
    description: 'Stock movements successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view stock movements.',
  })
  findAll() {
    return this.stockMovementsService.findAll();
  }

  @Get(':id')
  @RequirePermission('stock-movements:read')
  @ApiOperation({
    summary: 'Get a stock movement by ID',
    description:
      'Retrieves a specific stock movement record using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Stock movement ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Stock movement successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Stock movement not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view stock movements.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stockMovementsService.findOne(id);
  }
}
