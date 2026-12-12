
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardSummary() {
    const [
      totalFarmers,
      activeFarmers,
      totalPrograms,
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalDistributions,
      totalSupplyItems,
      inventory,
      feedbackSummary,
    ] = await Promise.all([
      this.prisma.farmer.count(),

      this.prisma.farmer.count({
        where: { isActive: true },
      }),

      this.prisma.assistanceProgram.count(),

      this.prisma.assistanceRequest.count(),

      this.prisma.assistanceRequest.count({
        where: { status: 'pending' },
      }),

      this.prisma.assistanceRequest.count({
        where: { status: 'approved' },
      }),

      this.prisma.assistanceRequest.count({
        where: { status: 'rejected' },
      }),

      this.prisma.distribution.count(),

      this.prisma.supplyItem.count({
        where: { isActive: true },
      }),

      this.prisma.supplyItem.findMany({
        where: { isActive: true },
        select: {
          quantityOnHand: true,
          reorderLevel: true,
        },
      }),

      this.prisma.feedback.aggregate({
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);

    const lowStockItems = inventory.filter(
      (item) => item.quantityOnHand <= item.reorderLevel,
    ).length;

    return {
      farmers: {
        total: totalFarmers,
        active: activeFarmers,
      },

      programs: {
        total: totalPrograms,
      },

      requests: {
        total: totalRequests,
        pending: pendingRequests,
        approved: approvedRequests,
        rejected: rejectedRequests,
      },

      distributions: {
        total: totalDistributions,
      },

      inventory: {
        activeSupplyItems: totalSupplyItems,
        lowStockItems,
      },

      feedback: {
        total: feedbackSummary._count.id,
        averageRating: feedbackSummary._avg.rating,
      },
    };
  }

  async getRequestsByProgram() {
    const programs = await this.prisma.assistanceProgram.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            requests: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return programs.map((program) => ({
      programId: program.id,
      programName: program.name,
      totalRequests: program._count.requests,
    }));
  }

  async getInventoryReport() {
    const items = await this.prisma.supplyItem.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        supplier: true,
      },
    });

    return items.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      unit: item.unit,
      quantityOnHand: item.quantityOnHand,
      reorderLevel: item.reorderLevel,

      stockStatus:
        item.quantityOnHand <= item.reorderLevel
          ? 'Low Stock'
          : 'Sufficient Stock',

      supplier: item.supplier?.name ?? null,
    }));
  }

  async getDistributionsReport() {
    return this.prisma.distribution.findMany({
      orderBy: {
        distributedAt: 'desc',
      },
      include: {
        request: {
          include: {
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
  }
}
