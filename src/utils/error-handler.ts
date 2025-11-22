import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { appConfig } from '../config/env';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public errors?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: any = undefined;

  // Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    errors = (err as any).errors?.map((error: any) => ({
      path: error.path.join('.'),
      message: error.message,
    })) || err.issues?.map((issue: any) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  }
  // Custom API errors
  else if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  }
  // Prisma errors
  else if (err.code === 'P2002') {
    statusCode = 409;
    message = `Unique constraint failed on: ${err.meta?.target?.join(', ')}`;
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }
  // JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }
  // Express validator errors
  else if (err.array && typeof err.array === 'function') {
    statusCode = 400;
    message = 'Validation Error';
    errors = err.array();
  }

  // Log error in development
  if (appConfig.nodeEnv === 'development') {
    console.error('Error:', err);
  }

  // Send response
  res.status(statusCode).json({
    success: false,
    error: {
      statusCode,
      message,
      ...(errors && { errors }),
      ...(appConfig.nodeEnv === 'development' && { stack: err.stack }),
    },
  });
};

export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
