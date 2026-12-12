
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

import { StockMovementsService } from './stock-movements.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: string;
  };
}

@Controller('stock-movements')
export class StockMovementsController {
  constructor(
    private readonly stockMovementsService: StockMovementsService,
  ) {}

  @Post()
  @RequirePermission('stock-movements:create')
  create(
    @Body() dto: CreateStockMovementDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.stockMovementsService.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('stock-movements:read')
  findAll() {
    return this.stockMovementsService.findAll();
  }

  @Get(':id')
  @RequirePermission('stock-movements:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.stockMovementsService.findOne(id);
  }
}
