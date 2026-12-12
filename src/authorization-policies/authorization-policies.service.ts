
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateAuthorizationPolicyDto } from './dto/update-authorization-policy.dto';

@Injectable()
export class AuthorizationPoliciesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.authorizationPolicy.findMany({
      orderBy: [
        { roleId: 'asc' },
        { permissionName: 'asc' },
      ],
      include: { role: true },
    });
  }

  async findOne(id: number) {
    const policy = await this.prisma.authorizationPolicy.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!policy) throw new NotFoundException('Authorization policy not found');
    return policy;
  }

  async update(id: number, dto: UpdateAuthorizationPolicyDto) {
    await this.findOne(id);

    return this.prisma.authorizationPolicy.update({
      where: { id },
      data: dto,
      include: { role: true },
    });
  }
}
