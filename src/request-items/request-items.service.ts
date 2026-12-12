
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateRequestItemDto } from './dto/create-request-item.dto';
import { UpdateRequestItemDto } from './dto/update-request-item.dto';

@Injectable()
export class RequestItemsService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE
  async create(dto: CreateRequestItemDto, userId: number) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Lock the parent request before checking its status.
        const requests = await tx.$queryRaw<
          Array<{ id: number; status: string }>
        >`
          SELECT id, status
          FROM assistance_requests
          WHERE id = ${dto.requestId}
          FOR UPDATE
        `;

        const request = requests[0];

        if (!request) {
          throw new NotFoundException('Request not found');
        }

        if (request.status !== 'pending') {
          throw new BadRequestException(
            'Items can only be added to pending requests',
          );
        }

        const item = await tx.supplyItem.findFirst({
          where: { id: dto.supplyItemId, isActive: true },
        });

        if (!item) {
          throw new NotFoundException('Active supply item not found');
        }

        const existing = await tx.requestItem.findUnique({
          where: {
            requestId_supplyItemId: {
              requestId: dto.requestId,
              supplyItemId: dto.supplyItemId,
            },
          },
        });

        if (existing) {
          throw new ConflictException(
            'This supply item is already in the request',
          );
        }

        const requestItem = await tx.requestItem.create({
          data: dto,
          include: { supplyItem: true, request: true },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'RequestItem',
            entityId: requestItem.id,
          },
        });

        return requestItem;
      });
    } catch (error) {
      // Handle duplicate items created by simultaneous requests.
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This supply item is already in the request',
        );
      }

      throw error;
    }
  }

  // READ ALL
  async findAll() {
    return this.prisma.requestItem.findMany({
      orderBy: { id: 'desc' },
      include: { supplyItem: true, request: true },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const item = await this.prisma.requestItem.findUnique({
      where: { id },
      include: { supplyItem: true, request: true },
    });

    if (!item) {
      throw new NotFoundException('Request item not found');
    }

    return item;
  }

  // UPDATE
  async update(
    id: number,
    dto: UpdateRequestItemDto,
    userId: number,
  ) {
    // Get the parent ID so we can lock the parent request first.
    const initialItem = await this.prisma.requestItem.findUnique({
      where: { id },
      select: { requestId: true },
    });

    if (!initialItem) {
      throw new NotFoundException('Request item not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the parent request to prevent status changes during this operation.
      const requests = await tx.$queryRaw<
        Array<{ id: number; status: string }>
      >`
        SELECT id, status
        FROM assistance_requests
        WHERE id = ${initialItem.requestId}
        FOR UPDATE
      `;

      const request = requests[0];

      if (!request) {
        throw new NotFoundException('Request not found');
      }

      if (request.status !== 'pending') {
        throw new BadRequestException(
          'Only pending request items can be updated',
        );
      }

      // Lock the item to prevent simultaneous item updates or deletion.
      const lockedItems = await tx.$queryRaw<Array<{ id: number }>>`
        SELECT id
        FROM request_items
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (lockedItems.length === 0) {
        throw new NotFoundException('Request item not found');
      }

      const existing = await tx.requestItem.findUnique({
        where: { id },
        include: { supplyItem: true, request: true },
      });

      if (!existing) {
        throw new NotFoundException('Request item not found');
      }

      // Validate against the final requested quantity.
      const finalRequested =
        dto.quantityRequested ?? existing.quantityRequested;

      const finalApproved =
        dto.quantityApproved ?? existing.quantityApproved;

      if (
        finalApproved !== null &&
        finalApproved > finalRequested
      ) {
        throw new BadRequestException(
          'Approved quantity cannot exceed requested quantity',
        );
      }

      const requestItem = await tx.requestItem.update({
        where: { id },
        data: dto,
        include: { supplyItem: true, request: true },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entity: 'RequestItem',
          entityId: requestItem.id,
        },
      });

      return requestItem;
    });
  }

  // DELETE
  async remove(id: number, userId: number) {
    const initialItem = await this.prisma.requestItem.findUnique({
      where: { id },
      select: { requestId: true },
    });

    if (!initialItem) {
      throw new NotFoundException('Request item not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the parent request first.
      const requests = await tx.$queryRaw<
        Array<{ id: number; status: string }>
      >`
        SELECT id, status
        FROM assistance_requests
        WHERE id = ${initialItem.requestId}
        FOR UPDATE
      `;

      const request = requests[0];

      if (!request) {
        throw new NotFoundException('Request not found');
      }

      if (request.status !== 'pending') {
        throw new BadRequestException(
          'Only pending request items can be removed',
        );
      }

      // Lock the item before deleting it.
      const lockedItems = await tx.$queryRaw<Array<{ id: number }>>`
        SELECT id
        FROM request_items
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (lockedItems.length === 0) {
        throw new NotFoundException('Request item not found');
      }

      await tx.auditLog.create({
        data: {
          userId,
          action: 'DELETE',
          entity: 'RequestItem',
          entityId: id,
        },
      });

      return tx.requestItem.delete({
        where: { id },
      });
    });
  }
}
