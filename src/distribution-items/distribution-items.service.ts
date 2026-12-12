
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DistributionItemsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.distributionItem.findMany({
      orderBy: { id: 'desc' },
      include: {
        distribution: true,
        supplyItem: true,
      },
    });
  }

  async findOne(id: number) {
    const item = await this.prisma.distributionItem.findUnique({
      where: { id },
      include: {
        distribution: true,
        supplyItem: true,
      },
    });

    if (!item) throw new NotFoundException('Distribution item not found');
    return item;
  }
}
