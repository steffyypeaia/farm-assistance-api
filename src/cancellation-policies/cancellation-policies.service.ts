
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCancellationPolicyDto } from './dto/create-cancellation-policy.dto';
import { UpdateCancellationPolicyDto } from './dto/update-cancellation-policy.dto';

@Injectable()
export class CancellationPoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateCancellationPolicyDto, userId: number) {
    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id: dto.programId },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const policy = await tx.cancellationPolicy.create({
        data: dto,
        include: { program: true },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'CancellationPolicy',
          entityId: policy.id,
        },
      });

      return policy;
    });
  }

  // READ ALL
  findAll() {
    return this.prisma.cancellationPolicy.findMany({
      orderBy: { effectiveDate: 'desc' },
      include: { program: true },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const policy = await this.prisma.cancellationPolicy.findUnique({
      where: { id },
      include: { program: true },
    });

    if (!policy) {
      throw new NotFoundException('Cancellation policy not found');
    }

    return policy;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateCancellationPolicyDto,
    userId: number,
  ) {
    await this.findOne(id);

    if (dto.programId !== undefined) {
      const program = await this.prisma.assistanceProgram.findUnique({
        where: { id: dto.programId },
      });

      if (!program) {
        throw new NotFoundException('Assistance program not found');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const policy = await tx.cancellationPolicy.update({
        where: { id },
        data: dto,
        include: { program: true },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'CancellationPolicy',
          entityId: policy.id,
        },
      });

      return policy;
    });
  }

  // DEACTIVATE (SOFT DELETE)
  async remove(id: number, userId: number) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const policy = await tx.cancellationPolicy.update({
        where: { id },
        data: { isActive: false },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'DEACTIVATE',
          entity: 'CancellationPolicy',
          entityId: policy.id,
        },
      });

      return policy;
    });
  }
}
