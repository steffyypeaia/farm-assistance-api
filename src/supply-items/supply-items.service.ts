
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplyItemDto } from './dto/create-supply-item.dto';
import { UpdateSupplyItemDto } from './dto/update-supply-item.dto';

@Injectable()
export class SupplyItemsService {
  constructor(private readonly prisma: PrismaService) {}

  // VALIDATE SUPPLIER
  private async validateSupplier(
    supplierId: number | null | undefined,
  ) {
    if (supplierId === undefined || supplierId === null) {
      return;
    }

    const supplier = await this.prisma.supplier.findFirst({
      where: {
        id: supplierId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!supplier) {
      throw new NotFoundException('Active supplier not found');
    }
  }

  // CREATE
  async create(dto: CreateSupplyItemDto, userId: number) {
    await this.validateSupplier(dto.supplierId);

    const existing = await this.prisma.supplyItem.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Supply item name already exists');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const item = await tx.supplyItem.create({
          data: {
            ...dto,
            quantityOnHand: 0,
          },
          include: {
            supplier: true,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'SupplyItem',
            entityId: item.id,
          },
        });

        return item;
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Supply item name already exists');
      }

      throw error;
    }
  }

  // READ ALL
  async findAll() {
    return this.prisma.supplyItem.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        supplier: true,
        _count: {
          select: {
            requestItems: true,
            distributionItems: true,
            stockMovements: true,
          },
        },
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const item = await this.prisma.supplyItem.findFirst({
      where: {
        id,
        isActive: true,
      },
      include: {
        supplier: true,
        _count: {
          select: {
            requestItems: true,
            distributionItems: true,
            stockMovements: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException('Supply item not found');
    }

    return item;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateSupplyItemDto,
    userId: number,
  ) {
    await this.findOne(id);

    await this.validateSupplier(dto.supplierId);

    if (dto.name) {
      const existing = await this.prisma.supplyItem.findUnique({
        where: { name: dto.name },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Supply item name already exists');
      }
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const item = await tx.supplyItem.update({
          where: { id },
          data: dto,
          include: {
            supplier: true,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'UPDATE',
            entity: 'SupplyItem',
            entityId: item.id,
          },
        });

        return item;
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Supply item name already exists');
      }

      throw error;
    }
  }

  // SOFT DELETE
  async remove(id: number, userId: number) {
    await this.findOne(id);

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.supplyItem.update({
        where: { id },
        data: {
          isActive: false,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'DEACTIVATE',
          entity: 'SupplyItem',
          entityId: item.id,
        },
      });

      return item;
    });
  }
}
