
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
  submit(@Body() dto: SubmitFeedbackDto) {
    return this.service.submit(dto);
  }

  // STAFF CREATE
  @Post()
  @RequirePermission('feedback:create')
  create(
    @Body() dto: CreateFeedbackDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(dto, req.user.id);
  }

  // STAFF READ ALL
  @Get()
  @RequirePermission('feedback:read')
  findAll() {
    return this.service.findAll();
  }

  // STAFF READ ONE
  @Get(':id')
  @RequirePermission('feedback:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}
