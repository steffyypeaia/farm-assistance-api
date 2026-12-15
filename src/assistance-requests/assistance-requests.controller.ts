
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { AssistanceRequestsService } from './assistance-requests.service';

import { CreateAssistanceRequestDto } from './dto/create-assistance-request.dto';
import { UpdateAssistanceRequestDto } from './dto/update-assistance-request.dto';
import { ReviewAssistanceRequestDto } from './dto/review-assistance-request.dto';
import { CancelAssistanceRequestDto } from './dto/cancel-assistance-request.dto';
import { TrackAssistanceRequestDto } from './dto/track-assistance-request.dto';

import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { RequirePermission, Public } from '../auth/decorators';

interface AuthenticatedRequest {
  user: {
    id: number;
    role: string;
  };
}

@ApiTags('Assistance Requests')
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
  @ApiOperation({
    summary: 'Track assistance request',
    description:
      'Allows farmers to check their assistance request status using their tracking information. This endpoint is public and limited to 5 requests per minute.',
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance request tracking information retrieved.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid tracking information.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assistance request not found.',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many tracking attempts. Please try again later.',
  })
  track(@Body() dto: TrackAssistanceRequestDto) {
    return this.assistanceRequestsService.track(dto);
  }

  // CREATE
  @Post()
  @ApiBearerAuth()
  @RequirePermission('requests:create')
  @ApiOperation({
    summary: 'Create assistance request',
    description:
      'Creates a new assistance request for a farmer under an assistance program. Requires the requests:create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'Assistance request successfully created.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request information or eligibility requirements not met.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing or invalid JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insufficient permissions.',
  })
  create(
    @Body() dto: CreateAssistanceRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.assistanceRequestsService.create(dto, req.user.id);
  }

  // READ ALL
  @Get()
  @ApiBearerAuth()
  @RequirePermission('requests:read')
  @ApiOperation({
    summary: 'Get all assistance requests',
    description:
      'Retrieves all assistance requests registered in the system.',
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance requests successfully retrieved.',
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
    return this.assistanceRequestsService.findAll();
  }

  // READ ONE
  @Get(':id')
  @ApiBearerAuth()
  @RequirePermission('requests:read')
  @ApiOperation({
    summary: 'Get assistance request by ID',
    description:
      'Retrieves a specific assistance request using its ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance request ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance request successfully retrieved.',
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
    description: 'Assistance request not found.',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.assistanceRequestsService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  @ApiBearerAuth()
  @RequirePermission('requests:update')
  @ApiOperation({
    summary: 'Update assistance request',
    description:
      'Updates an existing assistance request. Requires the requests:update permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance request ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance request successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid update information.',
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
    description: 'Assistance request not found.',
  })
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
  @ApiBearerAuth()
  @RequirePermission('requests:review')
  @ApiOperation({
    summary: 'Review assistance request',
    description:
      'Allows an authorized staff member to review an assistance request. Requires the requests:review permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance request ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance request successfully reviewed.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid review information.',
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
    description: 'Assistance request not found.',
  })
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
  @ApiBearerAuth()
  @RequirePermission('requests:cancel')
  @ApiOperation({
    summary: 'Cancel assistance request',
    description:
      'Cancels an existing assistance request according to the system cancellation rules. Requires the requests:cancel permission.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Assistance request ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Assistance request successfully cancelled.',
  })
  @ApiResponse({
    status: 400,
    description: 'Request cannot be cancelled or cancellation information is invalid.',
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
    description: 'Assistance request not found.',
  })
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
