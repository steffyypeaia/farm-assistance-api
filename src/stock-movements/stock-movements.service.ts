
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';

@Injectable()
export class StockMovementsService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE STOCK MOVEMENT
  async create(dto: CreateStockMovementDto, userId: number) {
    if (dto.movementType === 'in' && dto.quantity < 1) {
      throw new BadRequestException(
        'Received quantity must be greater than zero.',
      );
    }

    if (dto.movementType === 'adjust' && !dto.remarks?.trim()) {
      throw new BadRequestException(
        'An adjustment reason is required.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the supply item to prevent concurrent inventory changes.
      const lockedItems = await tx.$queryRaw<
        { id: number; quantity_on_hand: number }[]
      >`
        SELECT id, quantity_on_hand
        FROM supply_items
        WHERE id = ${dto.supplyItemId}
          AND is_active = true
        FOR UPDATE
      `;

      if (lockedItems.length === 0) {
        throw new NotFoundException('Active supply item not found');
      }

      const previousQuantity = lockedItems[0].quantity_on_hand;

      let updatedItem;

      if (dto.movementType === 'in') {
        updatedItem = await tx.supplyItem.update({
          where: { id: dto.supplyItemId },
          data: {
            quantityOnHand: { increment: dto.quantity },
          },
        });
      } else if (dto.movementType === 'adjust') {
        updatedItem = await tx.supplyItem.update({
          where: { id: dto.supplyItemId },
          data: {
            quantityOnHand: dto.quantity,
          },
        });
      } else {
        throw new BadRequestException('Invalid stock movement type.');
      }

      const movement = await tx.stockMovement.create({
        data: {
          supplyItemId: dto.supplyItemId,
          recordedBy: userId,
          movementType: dto.movementType,
          quantity: dto.quantity,
          previousQuantity,
          newQuantity: updatedItem.quantityOnHand,
          remarks: dto.remarks?.trim() || null,
        },
        include: {
          supplyItem: true,
          recorder: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'StockMovement',
          entityId: movement.id,
        },
      });

      return {
        message: 'Stock movement recorded successfully',
        movement,
        updatedInventory: updatedItem,
      };
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.stockMovement.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        supplyItem: true,
        distribution: true,
        recorder: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const movement = await this.prisma.stockMovement.findUnique({
      where: { id },
      include: {
        supplyItem: true,
        distribution: true,
        recorder: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!movement) {
      throw new NotFoundException('Stock movement not found');
    }

    return movement;
  }
}
