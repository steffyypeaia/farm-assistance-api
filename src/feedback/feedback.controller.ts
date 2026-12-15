
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Request } from 'express';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';

import { RequirePermission, Public } from '../auth/decorators';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    role: string;
  };
}

@ApiTags('Feedback')
@ApiBearerAuth()
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}

  // PUBLIC FARMER SUBMISSION
  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({
    default: {
      limit: 5,
      ttl: 60000,
    },
  })
  @Post('submit')
  @ApiOperation({
    summary: 'Submit farmer feedback',
    description:
      'Public endpoint that allows farmers to submit feedback using their tracking information. ' +
      'Limited to 5 submissions per minute.',
  })
  @ApiResponse({
    status: 201,
    description: 'Feedback successfully submitted.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid feedback details or submission information.',
  })
  @ApiResponse({
    status: 404,
    description: 'Related assistance record not found.',
  })
  @ApiResponse({
    status: 409,
    description: 'Feedback has already been submitted for this distribution.',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests. Please try again later.',
  })
  submit(@Body() dto: SubmitFeedbackDto) {
    return this.service.submit(dto);
  }

  // STAFF CREATE
  @Post()
  @RequirePermission('feedback:create')
  @ApiOperation({
    summary: 'Create feedback record',
    description: 'Allows authorized staff to create a feedback record.',
  })
  @ApiResponse({
    status: 201,
    description: 'Feedback record successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid feedback details.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to create feedback.',
  })
  create(
    @Body() dto: CreateFeedbackDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  // STAFF READ ALL
  @Get()
  @RequirePermission('feedback:read')
  @ApiOperation({
    summary: 'Get all feedback records',
    description: 'Retrieves all feedback records available in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Feedback records successfully retrieved.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view feedback.',
  })
  findAll() {
    return this.service.findAll();
  }

  // STAFF READ ONE
  @Get(':id')
  @RequirePermission('feedback:read')
  @ApiOperation({
    summary: 'Get feedback by ID',
    description: 'Retrieves a specific feedback record using its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Feedback record ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Feedback record successfully retrieved.',
  })
  @ApiResponse({
    status: 404,
    description: 'Feedback record not found.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. A valid JWT token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. The user does not have permission to view feedback.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
