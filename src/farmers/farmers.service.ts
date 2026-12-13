
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateFarmerDto } from './dto/create-farmer.dto';
import { UpdateFarmerDto } from './dto/update-farmer.dto';

@Injectable()
export class FarmersService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE FARMER
  async create(dto: CreateFarmerDto, userId: number) {
    const barangay = await this.prisma.barangay.findUnique({
      where: { id: dto.barangayId },
    });

    if (!barangay) {
      throw new BadRequestException('Barangay does not exist');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const farmer = await tx.farmer.create({
          data: {
            ...dto,
            registeredBy: userId,
            consentAt: dto.consentGiven ? new Date() : null,
          },
          include: {
            barangay: true,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'Farmer',
            entityId: farmer.id,
          },
        });

        return farmer;
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Farmer number already exists',
        );
      }

      throw error;
    }
  }

  // GET ALL FARMERS
  async findAll() {
    return this.prisma.farmer.findMany({
      where: {
        isActive: true,
      },
      include: {
        barangay: true,
      },
      orderBy: {
        lastName: 'asc',
      },
    });
  }

  // GET FARMER BY ID
  async findOne(id: number) {
    const farmer = await this.prisma.farmer.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        barangay: true,
      },
    });

    if (!farmer) {
      throw new NotFoundException('Farmer not found');
    }

    return farmer;
  }

  // UPDATE FARMER
  async update(
    id: number,
    dto: UpdateFarmerDto,
    userId: number,
  ) {
    await this.findOne(id);

    if (dto.barangayId !== undefined) {
      const barangay = await this.prisma.barangay.findUnique({
        where: { id: dto.barangayId },
      });

      if (!barangay) {
        throw new BadRequestException('Barangay does not exist');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const farmer = await tx.farmer.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.consentGiven !== undefined
            ? {
                consentAt: dto.consentGiven
                  ? new Date()
                  : null,
              }
            : {}),
        },
        include: {
          barangay: true,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'Farmer',
          entityId: farmer.id,
        },
      });

      return farmer;
    });
  }

  // DELETE FARMER (SOFT DELETE)
  async remove(id: number, userId: number) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const farmer = await tx.farmer.update({
        where: { id },
        data: {
          isActive: false,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'DEACTIVATE',
          entity: 'Farmer',
          entityId: farmer.id,
        },
      });

      return farmer;
    });
  }
}
