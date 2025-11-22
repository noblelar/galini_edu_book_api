import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticateJWT';
import { asyncHandler } from '../../utils/error-handler';
import {
  updateUserSchema,
  listUsersSchema,
  assignRoleSchema,
} from './user.schemas';
import { UserService } from './user.service';

const userService = new UserService();

export const getMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const user = await userService.getUserById(req.user.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = updateUserSchema.parse(req.body);
  const user = await userService.updateUser(req.user.id, input);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const getUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params as { id: string };
  const user = await userService.getUserById(id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const listUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const input = listUsersSchema.parse(req.query);
  const result = await userService.listUsers(input);

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export const assignRoles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const input = assignRoleSchema.parse(req.body);
  const user = await userService.assignRoles(id, input);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const result = await userService.deleteUser(id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
