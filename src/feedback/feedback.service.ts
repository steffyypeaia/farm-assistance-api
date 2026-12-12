
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';

@Injectable()
export class FeedbackService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE FEEDBACK
  async create(dto: CreateFeedbackDto, userId: number) {
    const request = await this.prisma.assistanceRequest.findUnique({
      where: { id: dto.requestId },
    });

    if (!request) {
      throw new NotFoundException('Assistance request not found');
    }

    if (request.status !== 'approved') {
      throw new BadRequestException(
        'Feedback can only be submitted for approved requests',
      );
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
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

        // AUDIT LOG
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
      // Prisma P2002 means a unique constraint was violated.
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

  // READ ALL
  findAll() {
    return this.prisma.feedback.findMany({
      orderBy: {
        createdAt: 'desc',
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
  }

  // READ ONE
  async findOne(id: number) {
    const feedback = await this.prisma.feedback.findUnique({
      where: { id },
      include: {
        request: {
          include: {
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
