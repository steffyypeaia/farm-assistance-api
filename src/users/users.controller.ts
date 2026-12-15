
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

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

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

@ApiTags('User Management')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  // CREATE USER
  @Post()
  @RequirePermission('users:create')
  @ApiOperation({
    summary: 'Create a new user',
    description:
      'Creates a new system account. Requires the users:create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'User successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid user information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 409,
    description: 'User email already exists.',
  })
  create(
    @Body() dto: CreateUserDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  // GET ALL USERS
  @Get()
  @RequirePermission('users:read')
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieves the list of registered system users. Requires the users:read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'Users successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  findAll() {
    return this.service.findAll();
  }

  // GET ONE USER
  @Get(':id')
  @RequirePermission('users:read')
  @ApiOperation({
    summary: 'Get user by ID',
    description:
      'Retrieves the details of a specific user using their ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'User ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // CHANGE OWN PASSWORD
  @Patch('me/password')
  @ApiOperation({
    summary: 'Change own password',
    description:
      'Allows the currently authenticated user to change their own password by providing their current password and a new password.',
  })
  @ApiResponse({
    status: 200,
    description: 'Password successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid password information or current password.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  updateMyPassword(
    @Body() dto: UpdateMyCredentialsDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.updateMyPassword(
      req.user.id,
      dto,
    );
  }

  // UPDATE USER
  @Patch(':id')
  @RequirePermission('users:update')
  @ApiOperation({
    summary: 'Update user information',
    description:
      'Updates an existing system user. Requires the users:update permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'User ID to update',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid update information.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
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
  @ApiOperation({
    summary: 'Deactivate user',
    description:
      'Deactivates an existing user account. Requires the users:delete permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'User ID to deactivate',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully deactivated.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid or missing JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
  })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.remove(id, req.user.id);
  }
}
