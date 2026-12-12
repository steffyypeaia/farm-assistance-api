
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateFarmerDto } from './dto/create-farmer.dto';
import { UpdateFarmerDto } from './dto/update-farmer.dto';

@Injectable()
export class FarmersService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE FARMER
  async create(dto: CreateFarmerDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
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
