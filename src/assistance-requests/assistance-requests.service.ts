
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { randomBytes, randomInt } from 'crypto';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';

import { CreateAssistanceRequestDto } from './dto/create-assistance-request.dto';
import { UpdateAssistanceRequestDto } from './dto/update-assistance-request.dto';
import { ReviewAssistanceRequestDto } from './dto/review-assistance-request.dto';
import { CancelAssistanceRequestDto } from './dto/cancel-assistance-request.dto';
import { TrackAssistanceRequestDto } from './dto/track-assistance-request.dto';

@Injectable()
export class AssistanceRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  // Remove the stored PIN hash before returning request data.
  private removeTrackingPinHash<T extends object>(request: T) {
    const safeRequest = { ...request } as Record<string, unknown>;

    delete safeRequest['trackingPinHash'];

    return safeRequest;
  }

  // CREATE
  async create(dto: CreateAssistanceRequestDto, userId: number) {
    const farmer = await this.prisma.farmer.findFirst({
      where: {
        id: dto.farmerId,
        isActive: true,
      },
    });

    if (!farmer) {
      throw new NotFoundException('Active farmer not found');
    }

    if (!farmer.consentGiven) {
      throw new BadRequestException(
        'Farmer consent is required before creating an assistance request',
      );
    }

    const program = await this.prisma.assistanceProgram.findUnique({
      where: { id: dto.programId },
    });

    if (!program) {
      throw new NotFoundException('Assistance program not found');
    }

    if (program.status !== 'active') {
      throw new BadRequestException(
        'Cannot submit a request to an inactive assistance program',
      );
    }

    // Generate unique tracking credentials.
    const trackingNumber = `FARM-${new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '')}-${randomBytes(8).toString('hex').toUpperCase()}`;

    // Generate an 8-digit security PIN.
    const trackingPin = randomInt(0, 100_000_000)
      .toString()
      .padStart(8, '0');

    // Hash the PIN before saving it.
    const trackingPinHash = await bcrypt.hash(trackingPin, 12);

    return this.prisma.$transaction(async (tx) => {
      const request = await tx.assistanceRequest.create({
        data: {
          farmerId: dto.farmerId,
          programId: dto.programId,
          remarks: dto.remarks,
          trackingNumber,
          trackingPinHash,
        },
        include: {
          farmer: true,
          program: true,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'AssistanceRequest',
          entityId: request.id,
        },
      });

      const safeRequest = this.removeTrackingPinHash(request);

      // Return the PIN only once, during creation.
      return {
        ...safeRequest,
        trackingCredentials: {
          trackingNumber,
          securityPin: trackingPin,
        },
      };
    });
  }

  // READ ALL
  async findAll() {
    const requests = await this.prisma.assistanceRequest.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        farmer: {
          include: {
            barangay: true,
          },
        },
        program: true,
        reviewer: {
          select: {
            id: true,
            fullName: true,
          },
        },
        canceller: {
          select: {
            id: true,
            fullName: true,
          },
        },
        _count: {
          select: {
            items: true,
            feedback: true,
            distributions: true,
          },
        },
      },
    });

    return requests.map((request) =>
      this.removeTrackingPinHash(request),
    );
  }

  // READ ONE
  async findOne(id: number) {
    const request = await this.prisma.assistanceRequest.findUnique({
      where: { id },
      include: {
        farmer: {
          include: {
            barangay: true,
          },
        },
        program: true,
        reviewer: {
          select: {
            id: true,
            fullName: true,
          },
        },
        canceller: {
          select: {
            id: true,
            fullName: true,
          },
        },
        items: {
          include: {
            supplyItem: true,
          },
        },
        feedback: true,
        distributions: true,
      },
    });

    if (!request) {
      throw new NotFoundException('Assistance request not found');
    }

    return this.removeTrackingPinHash(request);
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateAssistanceRequestDto,
    userId: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        Array<{ id: number; status: string }>
      >`
        SELECT id, status
        FROM assistance_requests
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (locked.length === 0) {
        throw new NotFoundException('Assistance request not found');
      }

      if (locked[0].status !== 'pending') {
        throw new BadRequestException(
          'Only pending requests can be updated',
        );
      }

      if (dto.farmerId !== undefined) {
        const farmer = await tx.farmer.findFirst({
          where: {
            id: dto.farmerId,
            isActive: true,
            consentGiven: true,
          },
        });

        if (!farmer) {
          throw new NotFoundException(
            'Active farmer with consent not found',
          );
        }
      }

      if (dto.programId !== undefined) {
        const program = await tx.assistanceProgram.findFirst({
          where: {
            id: dto.programId,
            status: 'active',
          },
        });

        if (!program) {
          throw new NotFoundException(
            'Active assistance program not found',
          );
        }
      }

      const request = await tx.assistanceRequest.update({
        where: { id },
        data: dto,
        include: {
          farmer: true,
          program: true,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'AssistanceRequest',
          entityId: request.id,
        },
      });

      return this.removeTrackingPinHash(request);
    });
  }

  // REVIEW
  async review(
    id: number,
    dto: ReviewAssistanceRequestDto,
    userId: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        Array<{ id: number; status: string }>
      >`
        SELECT id, status
        FROM assistance_requests
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (locked.length === 0) {
        throw new NotFoundException('Assistance request not found');
      }

      if (locked[0].status !== 'pending') {
        throw new BadRequestException(
          'This request has already been reviewed',
        );
      }

      const existing = await tx.assistanceRequest.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new NotFoundException('Assistance request not found');
      }

      const request = await tx.assistanceRequest.update({
        where: { id },
        data: {
          status: dto.status,
          remarks: dto.remarks ?? existing.remarks,
          reviewedBy: userId,
          reviewedAt: new Date(),
        },
        include: {
          farmer: true,
          program: true,
          reviewer: {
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
          entity: 'AssistanceRequest',
          entityId: request.id,
        },
      });

      return this.removeTrackingPinHash(request);
    });
  }

  // CANCEL
  async cancel(
    id: number,
    dto: CancelAssistanceRequestDto,
    userId: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<
        Array<{ id: number; status: string }>
      >`
        SELECT id, status
        FROM assistance_requests
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (locked.length === 0) {
        throw new NotFoundException('Assistance request not found');
      }

      if (locked[0].status !== 'pending') {
        throw new BadRequestException(
          'Only pending assistance requests can be cancelled',
        );
      }

      const request = await tx.assistanceRequest.update({
        where: { id },
        data: {
          status: 'cancelled',
          cancelledBy: userId,
          cancelledAt: new Date(),
          cancellationReason: dto.reason,
        },
        include: {
          farmer: true,
          program: true,
          canceller: {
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
          action: 'CANCEL',
          entity: 'AssistanceRequest',
          entityId: request.id,
        },
      });

      return this.removeTrackingPinHash(request);
    });
  }

  // TRACK REQUEST
  async track(dto: TrackAssistanceRequestDto) {
    const request = await this.prisma.assistanceRequest.findUnique({
      where: {
        trackingNumber: dto.trackingNumber.trim(),
      },
      select: {
        id: true,
        trackingNumber: true,
        trackingPinHash: true,
        status: true,
        remarks: true,
        createdAt: true,
        reviewedAt: true,
        program: {
          select: {
            name: true,
          },
        },
        items: {
          select: {
            quantityRequested: true,
            quantityApproved: true,
            supplyItem: {
              select: {
                name: true,
              },
            },
          },
        },
        distributions: {
          select: {
            id: true,
            status: true,
            distributedAt: true,
          },
        },
      },
    });

    if (!request || !request.trackingPinHash) {
      throw new NotFoundException(
        'Invalid tracking number or security PIN',
      );
    }

    const isPinValid = await bcrypt.compare(
      dto.securityPin,
      request.trackingPinHash,
    );

    if (!isPinValid) {
      throw new NotFoundException(
        'Invalid tracking number or security PIN',
      );
    }

    const { trackingPinHash, ...safeRequest } = request;

    return safeRequest;
  }

}
