
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { Prisma } from '../generated/prisma/client';
import * as bcrypt from 'bcryptjs';

import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateMyCredentialsDto } from './dto/update-my-credentials.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly safeUserSelect = {
    id: true,
    roleId: true,
    fullName: true,
    email: true,
    isActive: true,
    createdAt: true,
    role: true,
  } satisfies Prisma.UserSelect;

  // CREATE USER
  async create(dto: CreateUserDto, actorId: number) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.roleId },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            roleId: dto.roleId,
            fullName: dto.fullName,
            email: dto.email,
            passwordHash,
          },
          select: this.safeUserSelect,
        });

        await tx.auditLog.create({
          data: {
            userId: actorId,
            action: 'CREATE',
            entity: 'User',
            entityId: user.id,
          },
        });

        return user;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  // GET ALL USERS
  findAll() {
    return this.prisma.user.findMany({
      orderBy: { fullName: 'asc' },
      select: this.safeUserSelect,
    });
  }

  // GET ONE USER
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: this.safeUserSelect,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // UPDATE USER
  async update(
    id: number,
    dto: UpdateUserDto,
    actorId: number,
  ) {
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    const newRole =
      dto.roleId !== undefined
        ? await this.prisma.role.findUnique({
            where: { id: dto.roleId },
          })
        : existingUser.role;

    if (!newRole) {
      throw new NotFoundException('Role not found');
    }

    // Prevent deactivating or demoting the last active administrator.
    const isLosingAdminStatus =
      existingUser.isActive &&
      existingUser.role.name === 'admin' &&
      (dto.isActive === false || newRole.name !== 'admin');

    if (isLosingAdminStatus) {
      const activeAdminCount = await this.prisma.user.count({
        where: {
          isActive: true,
          role: { name: 'admin' },
        },
      });

      if (activeAdminCount <= 1) {
        throw new BadRequestException(
          'Cannot deactivate or demote the last active administrator',
        );
      }
    }

    const data: Prisma.UserUpdateInput = {};

    if (dto.roleId !== undefined) {
      data.role = { connect: { id: dto.roleId } };
    }

    if (dto.fullName !== undefined) {
      data.fullName = dto.fullName;
    }

    if (dto.email !== undefined) {
      data.email = dto.email;
    }

    if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
    }

    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
          where: { id },
          data,
          select: this.safeUserSelect,
        });

        await tx.auditLog.create({
          data: {
            userId: actorId,
            action: 'UPDATE',
            entity: 'User',
            entityId: user.id,
          },
        });

        return user;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  // CHANGE OWN PASSWORD
  async updateMyPassword(
    userId: number,
    dto: UpdateMyCredentialsDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new BadRequestException(
        'Current password is incorrect',
      );
    }

    const isSamePassword = await bcrypt.compare(
      dto.newPassword,
      user.passwordHash,
    );

    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    const newPasswordHash = await bcrypt.hash(
      dto.newPassword,
      10,
    );

    return this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          passwordHash: newPasswordHash,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'UPDATE_PASSWORD',
          entity: 'User',
          entityId: userId,
        },
      });

      return {
        message: 'Password updated successfully',
      };
    });
  }

  // SOFT DELETE / DEACTIVATE USER
  async remove(id: number, actorId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isActive && user.role.name === 'admin') {
      const activeAdminCount = await this.prisma.user.count({
        where: {
          isActive: true,
          role: { name: 'admin' },
        },
      });

      if (activeAdminCount <= 1) {
        throw new BadRequestException(
          'Cannot deactivate the last active administrator',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id },
        data: { isActive: false },
        select: this.safeUserSelect,
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'DEACTIVATE',
          entity: 'User',
          entityId: updatedUser.id,
        },
      });

      return updatedUser;
    });
  }
}
