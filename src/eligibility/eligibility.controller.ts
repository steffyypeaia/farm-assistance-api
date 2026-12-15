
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

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { EligibilityService } from './eligibility.service';
import { UpsertEligibilityCriteriaDto } from './dto/upsert-eligibility-criteria.dto';
import { AssessEligibilityDto } from './dto/assess-eligibility.dto';
import { VerifyEligibilityDto } from './dto/verify-eligibility.dto';
import { RequirePermission } from '../auth/decorators';

@ApiTags('Eligibility')
@ApiBearerAuth()
@Controller('eligibility')
export class EligibilityController {
  constructor(
    private readonly eligibilityService: EligibilityService,
  ) {}

  // GET ALL ELIGIBILITY ASSESSMENTS
  @Get('assessments')
  @RequirePermission('eligibility-assessments:read')
  @ApiOperation({
    summary: 'Get all eligibility assessments',
    description:
      'Retrieves all farmer eligibility assessment records.',
  })
  @ApiResponse({
    status: 200,
    description: 'Eligibility assessments successfully retrieved.',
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
    return this.eligibilityService.findAll();
  }

  // GET ASSESSMENTS FOR A SPECIFIC FARMER
  @Get('farmers/:farmerId/assessments')
  @RequirePermission('eligibility-assessments:read')
  @ApiOperation({
    summary: 'Get farmer eligibility assessments',
    description:
      'Retrieves all eligibility assessment records associated with a specific farmer.',
  })
  @ApiParam({
    name: 'farmerId',
    type: Number,
    description: 'Farmer ID',
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Farmer assessments successfully retrieved.',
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
  findByFarmer(
    @Param('farmerId', ParseIntPipe) farmerId: number,
  ) {
    return this.eligibilityService.findByFarmer(farmerId);
  }

  // GET PROGRAM ELIGIBILITY CRITERIA
  @Get('programs/:programId/criteria')
  @RequirePermission('eligibility-criteria:read')
  @ApiOperation({
    summary: 'Get program eligibility criteria',
    description:
      'Retrieves the eligibility requirements configured for a specific assistance program.',
  })
  @ApiParam({
    name: 'programId',
    type: Number,
    description: 'Assistance program ID',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Eligibility criteria successfully retrieved.',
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
    description: 'Assistance program or criteria not found.',
  })
  findCriteria(
    @Param('programId', ParseIntPipe) programId: number,
  ) {
    return this.eligibilityService.findCriteria(programId);
  }

  // CREATE OR UPDATE PROGRAM ELIGIBILITY CRITERIA
  @Patch('programs/:programId/criteria')
  @RequirePermission('eligibility-criteria:update')
  @ApiOperation({
    summary: 'Create or update eligibility criteria',
    description:
      'Creates or updates the eligibility requirements for a specific assistance program.',
  })
  @ApiParam({
    name: 'programId',
    type: Number,
    description: 'Assistance program ID',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Eligibility criteria successfully saved or updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid eligibility criteria.',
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
    description: 'Assistance program not found.',
  })
  upsertCriteria(
    @Param('programId', ParseIntPipe) programId: number,
    @Body() dto: UpsertEligibilityCriteriaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.eligibilityService.upsertCriteria(
      programId,
      dto,
      req.user.id,
    );
  }

  // AUTOMATIC ELIGIBILITY ASSESSMENT
  @Post('assessments')
  @RequirePermission('eligibility-assessments:create')
  @ApiOperation({
    summary: 'Assess farmer eligibility',
    description:
      'Performs an automatic eligibility assessment for a farmer based on the configured assistance program criteria.',
  })
  @ApiResponse({
    status: 201,
    description: 'Eligibility assessment successfully processed.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid assessment information.',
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
    description: 'Farmer or assistance program not found.',
  })
  assess(
    @Body() dto: AssessEligibilityDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.eligibilityService.assess(dto, req.user.id);
  }

  // MANUAL ELIGIBILITY VERIFICATION
  @Patch('assessments/:id/verify')
  @RequirePermission('eligibility-assessments:update')
  @ApiOperation({
    summary: 'Manually verify eligibility assessment',
    description:
      'Allows an authorized user to manually verify or update a farmer eligibility assessment, including its verification remarks.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Eligibility assessment ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Eligibility assessment successfully verified.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid verification information.',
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
    description: 'Eligibility assessment not found.',
  })
  verify(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: VerifyEligibilityDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.eligibilityService.verify(
      id,
      dto,
      req.user.id,
    );
  }
}
