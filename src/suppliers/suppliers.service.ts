
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateSupplierDto, actorId: number) {
    return this.prisma.$transaction(async (tx) => {
      const supplier = await tx.supplier.create({
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'CREATE',
          entity: 'Supplier',
          entityId: supplier.id,
        },
      });

      return supplier;
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.supplier.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const supplier = await this.prisma.supplier.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        items: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            category: true,
            unit: true,
            quantityOnHand: true,
          },
        },
        _count: {
          select: { items: true },
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    return supplier;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateSupplierDto,
    actorId: number,
  ) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const supplier = await tx.supplier.update({
        where: { id },
        data: dto,
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'UPDATE',
          entity: 'Supplier',
          entityId: supplier.id,
        },
      });

      return supplier;
    });
  }

  // DEACTIVATE
  async remove(id: number, actorId: number) {
    const supplier = await this.findOne(id);

    if (supplier._count.items > 0) {
      throw new BadRequestException(
        'Cannot deactivate this supplier because supply items are associated with it. Reassign those items first.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedSupplier = await tx.supplier.update({
        where: { id },
        data: { isActive: false },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'DEACTIVATE',
          entity: 'Supplier',
          entityId: updatedSupplier.id,
        },
      });

      return updatedSupplier;
    });
  }
}
