
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';

@Injectable()
export class FeedbackService {
  constructor(private readonly prisma: PrismaService) {}


  // PUBLIC FARMER SUBMISSION
  async submit(dto: SubmitFeedbackDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Lock request to prevent simultaneous feedback submissions.
        const lockedRequest = await tx.$queryRaw<{ id: number }[]>`
          SELECT id
          FROM assistance_requests
          WHERE tracking_number = ${dto.trackingNumber.trim()}
          FOR UPDATE
        `;

        if (lockedRequest.length === 0) {
          throw new NotFoundException(
            'Invalid tracking number or security PIN',
          );
        }

        const request = await tx.assistanceRequest.findUnique({
          where: { id: lockedRequest[0].id },
          select: {
            id: true,
            trackingPinHash: true,
          },
        });

        if (!request?.trackingPinHash) {
          throw new NotFoundException(
            'Invalid tracking number or security PIN',
          );
        }

        // Verify PIN.
        const isValidPin = await bcrypt.compare(
          dto.securityPin,
          request.trackingPinHash,
        );

        if (!isValidPin) {
          throw new NotFoundException(
            'Invalid tracking number or security PIN',
          );
        }

        // Require an actual released distribution.
        const releasedDistribution =
          await tx.distribution.findFirst({
            where: {
              requestId: request.id,
              status: 'RELEASED',
            },
            select: { id: true },
          });

        if (!releasedDistribution) {
          throw new BadRequestException(
            'Feedback can only be submitted after supplies have been released',
          );
        }

        // Check for existing feedback.
        const existingFeedback = await tx.feedback.findUnique({
          where: { requestId: request.id },
        });

        if (existingFeedback) {
          throw new ConflictException(
            'Feedback has already been submitted for this request',
          );
        }

        // Save feedback without including private farmer/request details.
        const feedback = await tx.feedback.create({
          data: {
            requestId: request.id,
            rating: dto.rating,
            comments: dto.comments?.trim() || null,
          },
          select: {
            id: true,
            requestId: true,
            rating: true,
            comments: true,
            createdAt: true,
          },
        });

        // Public submission: no authenticated staff user.
        await tx.auditLog.create({
          data: {
            userId: null,
            action: 'CREATE',
            entity: 'Feedback',
            entityId: feedback.id,
          },
        });

        return feedback;
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Feedback has already been submitted for this request',
        );
      }

      throw error;
    }
  }

  // STAFF CREATE - RETAINED
  async create(dto: CreateFeedbackDto, userId: number) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const request = await tx.assistanceRequest.findUnique({
          where: { id: dto.requestId },
        });

        if (!request) {
          throw new NotFoundException(
            'Assistance request not found',
          );
        }

        const releasedDistribution =
          await tx.distribution.findFirst({
            where: {
              requestId: request.id,
              status: 'RELEASED',
            },
            select: { id: true },
          });

        if (!releasedDistribution) {
          throw new BadRequestException(
            'Feedback can only be submitted after supplies have been released',
          );
        }

        const feedback = await tx.feedback.create({
          data: {
            requestId: dto.requestId,
            rating: dto.rating,
            comments: dto.comments,
          },
          include: {
            request: {
              include: {
                farmer: true,
                program: true,
              },
            },
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'Feedback',
            entityId: feedback.id,
          },
        });

        return feedback;
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Feedback has already been submitted for this request',
        );
      }

      throw error;
    }
  }


  // STAFF READ ALL
  findAll() {
    return this.prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        requestId: true,
        rating: true,
        comments: true,
        createdAt: true,
        request: {
          select: {
            id: true,
            trackingNumber: true,
            farmerId: true,
            programId: true,
            status: true,
            remarks: true,
            farmer: true,
            program: true,
          },
        },
      },
    });
  }

  // STAFF READ ONE
  async findOne(id: number) {
    const feedback = await this.prisma.feedback.findUnique({
      where: { id },
      select: {
        id: true,
        requestId: true,
        rating: true,
        comments: true,
        createdAt: true,
        request: {
          select: {
            id: true,
            trackingNumber: true,
            farmerId: true,
            programId: true,
            status: true,
            remarks: true,
            farmer: true,
            program: true,
          },
        },
      },
    });

    if (!feedback) {
      throw new NotFoundException('Feedback not found');
    }

    return feedback;
  }
}