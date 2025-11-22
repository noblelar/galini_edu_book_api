import { prisma } from '../../utils/prisma';
import { ApiError } from '../../utils/error-handler';
import { UpdateUserInput, ListUsersInput, AssignRoleInput } from './user.schemas';

export class UserService {
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        roles: true,
        profileImageUrl: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    return user;
  }

  async updateUser(userId: string, input: UpdateUserInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        phoneNumber: input.phoneNumber,
        profileImageUrl: input.profileImageUrl,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        roles: true,
        profileImageUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async listUsers(input: ListUsersInput) {
    const skip = (input.page - 1) * input.limit;

    const where: any = {};
    if (input.role) {
      where.roles = { has: input.role };
    }
    if (input.search) {
      where.OR = [
        { email: { contains: input.search, mode: 'insensitive' } },
        { firstName: { contains: input.search, mode: 'insensitive' } },
        { lastName: { contains: input.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          roles: true,
          profileImageUrl: true,
          createdAt: true,
        },
        skip,
        take: input.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        pages: Math.ceil(total / input.limit),
      },
    };
  }

  async assignRoles(userId: string, input: AssignRoleInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        roles: input.roles,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
      },
    });

    return user;
  }

  async deleteUser(userId: string) {
    await prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User deleted successfully' };
  }
}
