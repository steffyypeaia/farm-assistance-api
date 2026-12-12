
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

import { EligibilityService } from './eligibility.service';
import { UpsertEligibilityCriteriaDto } from './dto/upsert-eligibility-criteria.dto';
import { AssessEligibilityDto } from './dto/assess-eligibility.dto';
import { VerifyEligibilityDto } from './dto/verify-eligibility.dto';
import { RequirePermission } from '../auth/decorators';

@Controller('eligibility')
export class EligibilityController {
  constructor(
    private readonly eligibilityService: EligibilityService,
  ) {}

  // GET ALL ELIGIBILITY ASSESSMENTS
  @Get('assessments')
  @RequirePermission('eligibility-assessments:read')
  findAll() {
    return this.eligibilityService.findAll();
  }

  // GET ASSESSMENTS FOR A SPECIFIC FARMER
  @Get('farmers/:farmerId/assessments')
  @RequirePermission('eligibility-assessments:read')
  findByFarmer(
    @Param('farmerId', ParseIntPipe) farmerId: number,
  ) {
    return this.eligibilityService.findByFarmer(farmerId);
  }

  // GET PROGRAM ELIGIBILITY CRITERIA
  @Get('programs/:programId/criteria')
  @RequirePermission('eligibility-criteria:read')
  findCriteria(
    @Param('programId', ParseIntPipe) programId: number,
  ) {
    return this.eligibilityService.findCriteria(programId);
  }

  // CREATE OR UPDATE PROGRAM ELIGIBILITY CRITERIA
  @Patch('programs/:programId/criteria')
  @RequirePermission('eligibility-criteria:update')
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
  assess(
    @Body() dto: AssessEligibilityDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.eligibilityService.assess(dto, req.user.id);
  }

  // MANUAL ELIGIBILITY VERIFICATION
  @Patch('assessments/:id/verify')
  @RequirePermission('eligibility-assessments:update')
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
