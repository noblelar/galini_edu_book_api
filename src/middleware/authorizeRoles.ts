import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticateJWT';
import { ApiError } from '../utils/error-handler';

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, 'User not authenticated');
    }

    const hasRole = req.user.roles.some((role) =>
      allowedRoles.includes(role)
    );

    if (!hasRole) {
      throw new ApiError(
        403,
        `Insufficient permissions. Required roles: ${allowedRoles.join(', ')}`
      );
    }

    next();
  };
};

export const isAdmin = authorizeRoles('ADMIN');
export const isParent = authorizeRoles('PARENT');
export const isTutor = authorizeRoles('TUTOR');
export const isStudent = authorizeRoles('STUDENT');
export const isTutorOrAdmin = authorizeRoles('TUTOR', 'ADMIN');
export const isParentOrAdmin = authorizeRoles('PARENT', 'ADMIN');
