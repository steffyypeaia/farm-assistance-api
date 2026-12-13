
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateDistributionDto } from './dto/create-distribution.dto';

@Injectable()
export class DistributionsService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE DISTRIBUTION
  async create(dto: CreateDistributionDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      // Lock the parent request to serialize distribution creation.
      const lockedRequest = await tx.$queryRaw<{ id: number }[]>`
        SELECT id
        FROM assistance_requests
        WHERE id = ${dto.requestId}
        FOR UPDATE
      `;

      if (lockedRequest.length === 0) {
        throw new NotFoundException('Assistance request not found');
      }

      const request = await tx.assistanceRequest.findUnique({
        where: { id: dto.requestId },
        include: { items: true },
      });

      if (!request) {
        throw new NotFoundException('Assistance request not found');
      }

      if (request.status !== 'approved') {
        throw new BadRequestException(
          'Only approved requests can be distributed',
        );
      }

      if (!dto.items || dto.items.length === 0) {
        throw new BadRequestException(
          'At least one item is required for distribution',
        );
      }

      const recipientType = dto.recipientType ?? 'FARMER';
      const isRepresentative = recipientType === 'REPRESENTATIVE';

      if (isRepresentative) {
        if (
          !dto.representativeRelationship ||
          !dto.representativeContactNo ||
          !dto.authorizationMethod ||
          !dto.authorizationRemarks
        ) {
          throw new BadRequestException(
            'Representative relationship, contact number, authorization method, and authorization remarks are required',
          );
        }
      }

      const itemIds = dto.items.map((item) => item.supplyItemId);

      if (new Set(itemIds).size !== itemIds.length) {
        throw new BadRequestException(
          'Duplicate supply items are not allowed in one distribution',
        );
      }

      const distribution = await tx.distribution.create({
        data: {
          requestId: dto.requestId,
          releasedBy: userId,
          receivedByName: dto.receivedByName,
          recipientType,
          representativeRelationship: dto.representativeRelationship,
          representativeContactNo: dto.representativeContactNo,
          authorizationMethod: dto.authorizationMethod,
          authorizationRemarks: dto.authorizationRemarks,
          status: isRepresentative
            ? 'PENDING_AUTHORIZATION'
            : 'RELEASED',
          remarks: dto.remarks,
        },
      });

      for (const item of dto.items) {
        const approvedItem = request.items.find(
          (entry) => entry.supplyItemId === item.supplyItemId,
        );

        if (!approvedItem || approvedItem.quantityApproved === null) {
          throw new BadRequestException(
            `Supply item ${item.supplyItemId} has no approved quantity`,
          );
        }

        // Count previously released and reserved quantities.
        const previousDistributions =
          await tx.distributionItem.aggregate({
            where: {
              supplyItemId: item.supplyItemId,
              distribution: {
                requestId: dto.requestId,
                status: {
                  in: ['RELEASED', 'PENDING_AUTHORIZATION'],
                },
              },
            },
            _sum: {
              quantityReleased: true,
            },
          });

        const previouslyReserved =
          previousDistributions._sum.quantityReleased ?? 0;

        const remainingApproved =
          approvedItem.quantityApproved - previouslyReserved;

        if (remainingApproved <= 0) {
          throw new BadRequestException(
            `The approved quantity for supply item ${item.supplyItemId} has already been fully reserved or distributed`,
          );
        }

        if (item.quantityReleased > remainingApproved) {
          throw new BadRequestException(
            `Cannot release ${item.quantityReleased} for supply item ${item.supplyItemId}. Only ${remainingApproved} remaining from the approved quantity`,
          );
        }

        // Save the distribution item.
        await tx.distributionItem.create({
          data: {
            distributionId: distribution.id,
            supplyItemId: item.supplyItemId,
            quantityReleased: item.quantityReleased,
          },
        });

        // Representative claims reserve quantities only.
        if (isRepresentative) {
          continue;
        }

        // Lock the supply item and capture its previous quantity.
        const lockedStock = await tx.$queryRaw<
          { id: number; quantity_on_hand: number }[]
        >`
          SELECT id, quantity_on_hand
          FROM supply_items
          WHERE id = ${item.supplyItemId}
            AND is_active = true
          FOR UPDATE
        `;

        if (lockedStock.length === 0) {
          throw new BadRequestException(
            `Insufficient stock or inactive supply item ${item.supplyItemId}`,
          );
        }

        const previousQuantity = lockedStock[0].quantity_on_hand;

        if (previousQuantity < item.quantityReleased) {
          throw new BadRequestException(
            `Insufficient stock for supply item ${item.supplyItemId}`,
          );
        }

        const stock = await tx.supplyItem.updateMany({
          where: {
            id: item.supplyItemId,
            isActive: true,
            quantityOnHand: {
              gte: item.quantityReleased,
            },
          },
          data: {
            quantityOnHand: {
              decrement: item.quantityReleased,
            },
          },
        });

        if (stock.count === 0) {
          throw new BadRequestException(
            `Insufficient stock or inactive supply item ${item.supplyItemId}`,
          );
        }

        // Retrieve inventory after deduction.
        const updatedStock = await tx.supplyItem.findUnique({
          where: { id: item.supplyItemId },
          select: { quantityOnHand: true },
        });

        if (!updatedStock) {
          throw new NotFoundException('Supply item not found');
        }

        const stockMovement = await tx.stockMovement.create({
          data: {
            supplyItemId: item.supplyItemId,
            distributionId: distribution.id,
            recordedBy: userId,
            movementType: 'out',
            quantity: item.quantityReleased,
            previousQuantity,
            newQuantity: updatedStock.quantityOnHand,
            remarks: `Released through distribution #${distribution.id}`,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'StockMovement',
            entityId: stockMovement.id,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'Distribution',
          entityId: distribution.id,
        },
      });

      // Return distribution without exposing the tracking PIN hash.
      return tx.distribution.findUnique({
        where: { id: distribution.id },
        include: {
          request: {
            select: {
              id: true,
              trackingNumber: true,
              farmerId: true,
              programId: true,
              status: true,
              remarks: true,
              reviewedAt: true,
              createdAt: true,
              farmer: true,
              program: true,
            },
          },
          releaser: {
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
        },
      });
    });
  }

  // VERIFY REPRESENTATIVE AUTHORIZATION
  async verifyAuthorization(id: number, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      // Retrieve request ID before acquiring locks.
      const initialDistribution = await tx.distribution.findUnique({
        where: { id },
        select: {
          requestId: true,
        },
      });

      if (!initialDistribution) {
        throw new NotFoundException('Distribution not found');
      }

      // Lock parent request first.
      const lockedRequest = await tx.$queryRaw<{ id: number }[]>`
        SELECT id
        FROM assistance_requests
        WHERE id = ${initialDistribution.requestId}
        FOR UPDATE
      `;

      if (lockedRequest.length === 0) {
        throw new NotFoundException('Assistance request not found');
      }

      // Lock distribution.
      const lockedDistribution = await tx.$queryRaw<{ id: number }[]>`
        SELECT id
        FROM distributions
        WHERE id = ${id}
        FOR UPDATE
      `;

      if (lockedDistribution.length === 0) {
        throw new NotFoundException('Distribution not found');
      }

      // Re-read distribution after acquiring locks.
      const distribution = await tx.distribution.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              supplyItem: true,
            },
          },
        },
      });

      if (!distribution) {
        throw new NotFoundException('Distribution not found');
      }

      if (distribution.recipientType !== 'REPRESENTATIVE') {
        throw new BadRequestException(
          'Authorization verification is only required for representative claims',
        );
      }

      if (distribution.status !== 'PENDING_AUTHORIZATION') {
        throw new BadRequestException(
          'This distribution is not pending authorization verification',
        );
      }

      if (
        !distribution.authorizationMethod ||
        !distribution.authorizationRemarks
      ) {
        throw new BadRequestException(
          'Authorization details are incomplete',
        );
      }

      const request = await tx.assistanceRequest.findUnique({
        where: { id: distribution.requestId },
        include: { items: true },
      });

      if (!request || request.status !== 'approved') {
        throw new BadRequestException(
          'The assistance request is no longer approved',
        );
      }

      for (const item of distribution.items) {
        const approvedItem = request.items.find(
          (entry) => entry.supplyItemId === item.supplyItemId,
        );

        if (!approvedItem || approvedItem.quantityApproved === null) {
          throw new BadRequestException(
            `Supply item ${item.supplyItemId} has no approved quantity`,
          );
        }

        // Count other released and pending distributions.
        const previousDistributions =
          await tx.distributionItem.aggregate({
            where: {
              supplyItemId: item.supplyItemId,
              distributionId: {
                not: distribution.id,
              },
              distribution: {
                requestId: distribution.requestId,
                status: {
                  in: ['RELEASED', 'PENDING_AUTHORIZATION'],
                },
              },
            },
            _sum: {
              quantityReleased: true,
            },
          });

        const previouslyReserved =
          previousDistributions._sum.quantityReleased ?? 0;

        const remainingApproved =
          approvedItem.quantityApproved - previouslyReserved;

        if (item.quantityReleased > remainingApproved) {
          throw new BadRequestException(
            `Cannot release ${item.quantityReleased} for supply item ${item.supplyItemId}. Only ${remainingApproved} remaining from the approved quantity`,
          );
        }

        // Lock stock and capture previous quantity.
        const lockedStock = await tx.$queryRaw<
          { id: number; quantity_on_hand: number }[]
        >`
          SELECT id, quantity_on_hand
          FROM supply_items
          WHERE id = ${item.supplyItemId}
            AND is_active = true
          FOR UPDATE
        `;

        if (lockedStock.length === 0) {
          throw new BadRequestException(
            `Insufficient stock or inactive supply item ${item.supplyItemId}`,
          );
        }

        const previousQuantity = lockedStock[0].quantity_on_hand;

        if (previousQuantity < item.quantityReleased) {
          throw new BadRequestException(
            `Insufficient stock for supply item ${item.supplyItemId}`,
          );
        }

        // Deduct stock only after authorization is verified.
        const stock = await tx.supplyItem.updateMany({
          where: {
            id: item.supplyItemId,
            isActive: true,
            quantityOnHand: {
              gte: item.quantityReleased,
            },
          },
          data: {
            quantityOnHand: {
              decrement: item.quantityReleased,
            },
          },
        });

        if (stock.count === 0) {
          throw new BadRequestException(
            `Insufficient stock or inactive supply item ${item.supplyItemId}`,
          );
        }

        const updatedStock = await tx.supplyItem.findUnique({
          where: { id: item.supplyItemId },
          select: { quantityOnHand: true },
        });

        if (!updatedStock) {
          throw new NotFoundException('Supply item not found');
        }

        const stockMovement = await tx.stockMovement.create({
          data: {
            supplyItemId: item.supplyItemId,
            distributionId: distribution.id,
            recordedBy: userId,
            movementType: 'out',
            quantity: item.quantityReleased,
            previousQuantity,
            newQuantity: updatedStock.quantityOnHand,
            remarks: `Released through verified representative distribution #${distribution.id}`,
          },
        });

        await tx.auditLog.create({
          data: {
            userId,
            action: 'CREATE',
            entity: 'StockMovement',
            entityId: stockMovement.id,
          },
        });
      }

      // Preserve original releaser.
      // Record the staff member who verified authorization.
      const verifiedDistribution = await tx.distribution.update({
        where: { id },
        data: {
          status: 'RELEASED',
          authorizationVerified: true,
          authorizationVerifiedBy: userId,
          authorizationVerifiedAt: new Date(),
          distributedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'REVIEW',
          entity: 'Distribution',
          entityId: verifiedDistribution.id,
        },
      });

      // Return verified distribution without exposing PIN hash.
      return tx.distribution.findUnique({
        where: { id },
        include: {
          request: {
            select: {
              id: true,
              trackingNumber: true,
              farmerId: true,
              programId: true,
              status: true,
              remarks: true,
              reviewedAt: true,
              createdAt: true,
              farmer: true,
              program: true,
            },
          },
          releaser: {
            select: {
              id: true,
              fullName: true,
            },
          },
          authorizationVerifier: {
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
        },
      });
    });
  }

  // READ ALL
  async findAll() {
    return this.prisma.distribution.findMany({
      orderBy: {
        distributedAt: 'desc',
      },
      include: {
        request: {
          select: {
            id: true,
            trackingNumber: true,
            farmerId: true,
            programId: true,
            status: true,
            remarks: true,
            reviewedAt: true,
            createdAt: true,
            farmer: true,
            program: true,
          },
        },
        releaser: {
          select: {
            id: true,
            fullName: true,
          },
        },
        authorizationVerifier: {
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
      },
    });
  }

  // READ ONE
  async findOne(id: number) {
    const distribution = await this.prisma.distribution.findUnique({
      where: { id },
      include: {
        request: {
          select: {
            id: true,
            trackingNumber: true,
            farmerId: true,
            programId: true,
            status: true,
            remarks: true,
            reviewedAt: true,
            createdAt: true,
            farmer: true,
            program: true,
          },
        },
        releaser: {
          select: {
            id: true,
            fullName: true,
          },
        },
        authorizationVerifier: {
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
        stockMovements: true,
      },
    });

    if (!distribution) {
      throw new NotFoundException('Distribution not found');
    }

    return distribution;
  }
}
