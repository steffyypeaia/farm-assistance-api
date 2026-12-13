
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { AssessEligibilityDto } from './dto/assess-eligibility.dto';
import { UpsertEligibilityCriteriaDto } from './dto/upsert-eligibility-criteria.dto';
import { VerifyEligibilityDto } from './dto/verify-eligibility.dto';

@Injectable()
export class EligibilityService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE OR UPDATE PROGRAM ELIGIBILITY CRITERIA
  async upsertCriteria(
    programId: number,
    dto: UpsertEligibilityCriteriaDto,
    userId: number,
  ) {
    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id: programId },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const criteria = await tx.programEligibilityCriteria.upsert({
        where: { programId },
        create: {
          programId,
          ...dto,
        },
        update: {
          ...dto,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'ProgramEligibilityCriteria',
          entityId: criteria.id,
        },
      });

      return criteria;
    });
  }

  // GET PROGRAM ELIGIBILITY CRITERIA
  async findCriteria(programId: number) {
    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id: programId },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    return this.prisma.programEligibilityCriteria.findUnique({
      where: { programId },
    });
  }

  // AUTOMATIC FARMER ELIGIBILITY ASSESSMENT
  async assess(dto: AssessEligibilityDto, userId: number) {
    const farmer = await this.prisma.farmer.findUnique({
      where: { id: dto.farmerId },
    });

    if (!farmer) {
      throw new NotFoundException('Farmer not found');
    }

    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id: dto.programId },
      include: {
        eligibilityCriteria: true,
      },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    const reasons: string[] = [];
    const missingInformation: string[] = [];

    if (!farmer.isActive) {
      reasons.push('Farmer record is inactive');
    }

    if (program.status !== 'active') {
      reasons.push('Assistance program is not active');
    }

    const now = new Date();

    if (program.startDate && now < program.startDate) {
      reasons.push('Assistance program has not started');
    }

    if (program.endDate && now > program.endDate) {
      reasons.push('Assistance program has ended');
    }

    const criteria = program.eligibilityCriteria;

    // CHECK IF ELIGIBILITY CRITERIA ARE CONFIGURED
    if (!criteria) {
      missingInformation.push(
        'Eligibility criteria have not been configured for this program',
      );
    }

    // CHECK REQUIRED CROP
    if (criteria?.requiredCrop) {
      if (!farmer.mainCrop) {
        missingInformation.push('Farmer main crop is missing');
      } else if (
        farmer.mainCrop.trim().toLowerCase() !==
        criteria.requiredCrop.trim().toLowerCase()
      ) {
        reasons.push(
          `Required crop is ${criteria.requiredCrop}, but farmer grows ${farmer.mainCrop}`,
        );
      }
    }

    // CHECK MINIMUM FARM SIZE
    if (
      criteria?.minimumFarmSizeHa !== null &&
      criteria?.minimumFarmSizeHa !== undefined
    ) {
      if (farmer.farmSizeHa === null) {
        missingInformation.push('Farmer farm size is missing');
      } else if (
        Number(farmer.farmSizeHa) <
        Number(criteria.minimumFarmSizeHa)
      ) {
        reasons.push(
          `Minimum farm size is ${criteria.minimumFarmSizeHa} hectares`,
        );
      }
    }

    // DETERMINE AUTOMATIC ELIGIBILITY STATUS
    let autoStatus: string;

    if (reasons.length > 0) {
      autoStatus = 'INELIGIBLE';
    } else if (missingInformation.length > 0) {
      autoStatus = 'NEEDS_REVIEW';
    } else {
      autoStatus = 'ELIGIBLE';
    }

    const assessmentReasons = [
      ...reasons,
      ...missingInformation,
    ];

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.farmerEligibilityAssessment.findUnique({
        where: {
          farmerId_programId: {
            farmerId: dto.farmerId,
            programId: dto.programId,
          },
        },
      });

      const assessment = await tx.farmerEligibilityAssessment.upsert({
        where: {
          farmerId_programId: {
            farmerId: dto.farmerId,
            programId: dto.programId,
          },
        },
        create: {
          farmerId: dto.farmerId,
          programId: dto.programId,
          autoStatus,
          status: 'PENDING_VERIFICATION',
          autoReasons: assessmentReasons,
        },
        update: {
          autoStatus,
          status: 'PENDING_VERIFICATION',
          autoReasons: assessmentReasons,
          manualRemarks: null,
          verifiedBy: null,
          verifiedAt: null,
          assessedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: existing ? 'UPDATE' : 'CREATE',
          entity: 'FarmerEligibilityAssessment',
          entityId: assessment.id,
        },
      });

      return assessment;
    });
  }

  // GET ALL ELIGIBILITY ASSESSMENTS
  async findAll() {
    return this.prisma.farmerEligibilityAssessment.findMany({
      include: {
        farmer: {
          include: {
            barangay: true,
          },
        },
        program: true,
        verifier: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: {
        assessedAt: 'desc',
      },
    });
  }

  // GET ASSESSMENTS FOR A FARMER
  async findByFarmer(farmerId: number) {
    const farmer = await this.prisma.farmer.findUnique({
      where: { id: farmerId },
    });

    if (!farmer) {
      throw new NotFoundException('Farmer not found');
    }

    return this.prisma.farmerEligibilityAssessment.findMany({
      where: { farmerId },
      include: {
        program: true,
        verifier: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: {
        assessedAt: 'desc',
      },
    });
  }

  // MANUAL ELIGIBILITY VERIFICATION
  async verify(
    assessmentId: number,
    dto: VerifyEligibilityDto,
    userId: number,
  ) {
    const existing =
      await this.prisma.farmerEligibilityAssessment.findUnique({
        where: { id: assessmentId },
      });

    if (!existing) {
      throw new NotFoundException('Eligibility assessment not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const assessment =
        await tx.farmerEligibilityAssessment.update({
          where: { id: assessmentId },
          data: {
            status: dto.status,
            manualRemarks: dto.manualRemarks ?? null,
            verifiedBy: userId,
            verifiedAt: new Date(),
          },
          include: {
            farmer: true,
            program: true,
            verifier: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'REVIEW',
          entity: 'FarmerEligibilityAssessment',
          entityId: assessment.id,
        },
      });

      return assessment;
    });
  }
}
