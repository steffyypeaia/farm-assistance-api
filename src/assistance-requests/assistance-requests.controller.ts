
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Req,
} from '@nestjs/common';

import { AssistanceRequestsService } from './assistance-requests.service';

import { CreateAssistanceRequestDto } from './dto/create-assistance-request.dto';
import { UpdateAssistanceRequestDto } from './dto/update-assistance-request.dto';
import { ReviewAssistanceRequestDto } from './dto/review-assistance-request.dto';
import { CancelAssistanceRequestDto } from './dto/cancel-assistance-request.dto';
import { TrackAssistanceRequestDto } from './dto/track-assistance-request.dto';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { UseGuards } from '@nestjs/common';
import { RequirePermission, Public } from '../auth/decorators';

interface AuthenticatedRequest {
  user: {
    id: number;
    role: string;
  };
}

@Controller('assistance-requests')
export class AssistanceRequestsController {
  constructor(
    private readonly assistanceRequestsService: AssistanceRequestsService,
  ) {}

  // PUBLIC FARMER TRACKING
  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({
    default: {
      limit: 5,
      ttl: 60000,
    },
  })
  @Post('track')
  track(@Body() dto: TrackAssistanceRequestDto) {
    return this.assistanceRequestsService.track(dto);
  }

  // CREATE
  @Post()
  @RequirePermission('requests:create')
  create(
    @Body() dto: CreateAssistanceRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assistanceRequestsService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @RequirePermission('requests:read')
  findAll() {
    return this.assistanceRequestsService.findAll();
  }

  // READ ONE
  @Get(':id')
  @RequirePermission('requests:read')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assistanceRequestsService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @RequirePermission('requests:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssistanceRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assistanceRequestsService.update(
      id,
      dto,
      req.user.id,
    );
  }

  // REVIEW
  @Patch(':id/review')
  @RequirePermission('requests:review')
  review(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewAssistanceRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assistanceRequestsService.review(
      id,
      dto,
      req.user.id,
    );
  }

  // CANCEL
  @Patch(':id/cancel')
  @RequirePermission('requests:cancel')
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelAssistanceRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assistanceRequestsService.cancel(
      id,
      dto,
      req.user.id,
    );
  }
}
