
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateBarangayDto } from './dto/create-barangay.dto';
import { UpdateBarangayDto } from './dto/update-barangay.dto';

@Injectable()
export class BarangaysService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateBarangayDto, userId: number) {
    const existing = await this.prisma.barangay.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        municipality: {
          equals: dto.municipality,
          mode: 'insensitive',
        },
      },
    });

    if (existing) {
      throw new ConflictException(
        'Barangay already exists in this municipality',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const barangay = await tx.barangay.create({
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'Barangay',
          entityId: barangay.id,
        },
      });

      return barangay;
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.barangay.findMany({
      orderBy: [
        { municipality: 'asc' },
        { name: 'asc' },
      ],
      include: {
        _count: {
          select: { farmers: true },
        },
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const barangay = await this.prisma.barangay.findUnique({
      where: { id },
      include: {
        _count: {
          select: { farmers: true },
        },
      },
    });

    if (!barangay) {
      throw new NotFoundException('Barangay not found');
    }

    return barangay;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateBarangayDto,
    userId: number,
  ) {
    const currentBarangay = await this.findOne(id);

    const updatedName = dto.name;
    const updatedMunicipality = dto.municipality;

    if (
      updatedName !== undefined ||
      updatedMunicipality !== undefined
    ) {
      const existing = await this.prisma.barangay.findFirst({
        where: {
          id: { not: id },
          name: {
            equals: updatedName ?? currentBarangay.name,
            mode: 'insensitive',
          },
          municipality: {
            equals:
              updatedMunicipality ?? currentBarangay.municipality,
            mode: 'insensitive',
          },
        },
      });

      if (existing) {
        throw new ConflictException(
          'Barangay already exists in this municipality',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const barangay = await tx.barangay.update({
        where: { id },
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'Barangay',
          entityId: barangay.id,
        },
      });

      return barangay;
    });
  }

  // DELETE
  async remove(id: number, userId: number) {
    const barangay = await this.findOne(id);

    if (barangay._count.farmers > 0) {
      throw new BadRequestException(
        'Cannot delete this barangay because farmers are registered under it',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // Record the deletion before deleting the barangay.
      await tx.auditLog.create({
        data: {
          userId,
          action: 'DELETE',
          entity: 'Barangay',
          entityId: id,
        },
      });

      return tx.barangay.delete({
        where: { id },
      });
    });
  }
}
