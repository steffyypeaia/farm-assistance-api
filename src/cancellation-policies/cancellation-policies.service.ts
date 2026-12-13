
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCancellationPolicyDto } from './dto/create-cancellation-policy.dto';
import { UpdateCancellationPolicyDto } from './dto/update-cancellation-policy.dto';

@Injectable()
export class CancellationPoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateCancellationPolicyDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const program = await tx.assistanceProgram.findUnique({
        where: { id: dto.programId },
      });

      if (!program) {
        throw new NotFoundException('Assistance program not found');
      }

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

  // UPDATE / REACTIVATE
  async update(
    id: number,
    dto: UpdateCancellationPolicyDto,
    userId: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.cancellationPolicy.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new NotFoundException('Cancellation policy not found');
      }

      const isReactivation =
        !existing.isActive && dto.isActive === true;

      if (!existing.isActive && !isReactivation) {
        throw new BadRequestException(
          'Inactive cancellation policies can only be reactivated',
        );
      }

      if (dto.programId !== undefined) {
        const program = await tx.assistanceProgram.findUnique({
          where: { id: dto.programId },
        });

        if (!program) {
          throw new NotFoundException('Assistance program not found');
        }
      }

      const policy = await tx.cancellationPolicy.update({
        where: { id },
        data: dto,
        include: { program: true },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: isReactivation ? 'REACTIVATE' : 'UPDATE',
          entity: 'CancellationPolicy',
          entityId: policy.id,
        },
      });

      return policy;
    });
  }

  // DEACTIVATE (SOFT DELETE)
  async remove(id: number, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.cancellationPolicy.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new NotFoundException('Cancellation policy not found');
      }

      if (!existing.isActive) {
        throw new BadRequestException(
          'Cancellation policy is already inactive',
        );
      }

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
