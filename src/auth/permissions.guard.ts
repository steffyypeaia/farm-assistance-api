
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PrismaService } from '../prisma/prisma.service';
import { PERMISSION_KEY } from './decorators';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (
      !user ||
      !Number.isInteger(user.id) ||
      user.id <= 0 ||
      typeof user.role !== 'string'
    ) {
      throw new ForbiddenException('User authentication is required');
    }

    const granted = await this.prisma.authorizationPolicy.findFirst({
      where: {
        permissionName: required,
        isGranted: true,
        role: {
          name: user.role,
        },
      },
    });

    if (!granted) {
      throw new ForbiddenException(
        'You do not have permission to do this',
      );
    }

    return true;
  }
}
