import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { appConfig } from '../config/env';
import { ApiError } from '../utils/error-handler';
import { prisma } from '../utils/prisma';

export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    roles: string[];
  } | undefined;
}

export const authenticateJWT = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Missing or invalid authorization header');
    }

    const token = authHeader.slice(7); // Remove 'Bearer ' prefix
    
    try {
      const decoded = jwt.verify(token, appConfig.jwt.accessSecret) as any;
      
      // Get fresh user data from database to ensure roles are current
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          email: true,
          roles: true,
        },
      });

      if (!user) {
        throw new ApiError(401, 'User not found');
      }

      req.user = {
        id: user.id,
        email: user.email,
        roles: user.roles,
      };

      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new ApiError(401, 'Token has expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new ApiError(401, 'Invalid token');
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      
      try {
        const decoded = jwt.verify(token, appConfig.jwt.accessSecret) as any;
        
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: {
            id: true,
            email: true,
            roles: true,
          },
        });

        if (user) {
          req.user = {
            id: user.id,
            email: user.email,
            roles: user.roles,
          };
        }
      } catch (error) {
        // Silently fail - token is optional
      }
    }
    
    next();
  } catch (error) {
    next(error);
  }
};
