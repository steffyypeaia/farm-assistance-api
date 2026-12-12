
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateAssistanceProgramDto } from './dto/create-assistance-program.dto';
import { UpdateAssistanceProgramDto } from './dto/update-assistance-program.dto';

@Injectable()
export class AssistanceProgramsService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateAssistanceProgramDto, userId: number) {
    this.validateDates(dto.startDate, dto.endDate);

    return this.prisma.$transaction(async (tx) => {
      const program = await tx.assistanceProgram.create({
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'AssistanceProgram',
          entityId: program.id,
        },
      });

      return program;
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.assistanceProgram.findMany({
      orderBy: {
        startDate: 'desc',
      },
      include: {
        _count: {
          select: {
            requests: true,
            cancellationPolicies: true,
          },
        },
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            requests: true,
            cancellationPolicies: true,
          },
        },
      },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    return program;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateAssistanceProgramDto,
    userId: number,
  ) {
    const existing = await this.findOne(id);

    const startDate = dto.startDate ?? existing.startDate;
    const endDate =
      dto.endDate !== undefined ? dto.endDate : existing.endDate;

    this.validateDates(startDate, endDate ?? undefined);

    return this.prisma.$transaction(async (tx) => {
      const program = await tx.assistanceProgram.update({
        where: { id },
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'AssistanceProgram',
          entityId: program.id,
        },
      });

      return program;
    });
  }

  // DELETE
  async remove(id: number, userId: number) {
    const program = await this.findOne(id);

    if (
      program._count.requests > 0 ||
      program._count.cancellationPolicies > 0
    ) {
      throw new BadRequestException(
        'Cannot delete this assistance program because it has existing requests or cancellation policies',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          userId,
          action: 'DELETE',
          entity: 'AssistanceProgram',
          entityId: id,
        },
      });

      return tx.assistanceProgram.delete({
        where: { id },
      });
    });
  }

  // DATE VALIDATION
  private validateDates(startDate: Date, endDate?: Date) {
    if (
      endDate &&
      endDate.getTime() < startDate.getTime()
    ) {
      throw new BadRequestException(
        'End date cannot be earlier than start date',
      );
    }
  }
}
