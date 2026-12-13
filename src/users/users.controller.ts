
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
import type { Request } from 'express';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMyCredentialsDto } from './dto/update-my-credentials.dto';
import { RequirePermission } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: string;
  };
}

@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  // CREATE USER
  @Post()
  @RequirePermission('users:create')
  create(
    @Body() dto: CreateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  // GET ALL USERS
  @Get()
  @RequirePermission('users:read')
  findAll() {
    return this.service.findAll();
  }

  // GET ONE USER
  @Get(':id')
  @RequirePermission('users:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // CHANGE OWN PASSWORD
  @Patch('me/password')
  updateMyPassword(
    @Body() dto: UpdateMyCredentialsDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.updateMyPassword(
      req.user.id,
      dto,
    );
  }

  // UPDATE USER (ADMIN)
  @Patch(':id')
  @RequirePermission('users:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  // DEACTIVATE USER
  @Delete(':id')
  @RequirePermission('users:delete')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.remove(id, req.user.id);
  }
}
