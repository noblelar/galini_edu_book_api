import express, { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { appConfig } from './config/env';
import { errorHandler } from './utils/error-handler';
import { prisma } from './utils/prisma';

export const createApp = (): Express => {
  const app = express();

  // Trust proxy - important for production deployments
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: appConfig.cors.origin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Request logging
  app.use(morgan('combined'));

  // Body parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Global rate limiter
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(globalLimiter);

  // Auth rate limiter (stricter)
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit to 5 requests per 15 minutes
    message: 'Too many authentication attempts, please try again later.',
    skipSuccessfulRequests: true,
    standardHeaders: true,
  });

  // Payment rate limiter
  const paymentLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: 'Too many payment attempts, please try again later.',
    standardHeaders: true,
  });

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  // API version info
  app.get('/api/version', (req: Request, res: Response) => {
    res.json({ version: 'v1', status: 'running' });
  });

  // ==================== API Routes ====================

  // Auth routes (with stricter rate limiting)
  const authRouter = require('./modules/auth/auth.routes').default;
  app.use('/api/v1/auth', authLimiter, authRouter);

  // User routes
  const userRouter = require('./modules/users/user.routes').default;
  app.use('/api/v1/users', userRouter);

  // Parent routes
  const parentRouter = require('./modules/parents/parent.routes').default;
  app.use('/api/v1/parents', parentRouter);

  // Student routes
  const studentRouter = require('./modules/students/student.routes').default;
  app.use('/api/v1/students', studentRouter);

  // Tutor routes
  const tutorRouter = require('./modules/tutors/tutor.routes').default;
  app.use('/api/v1/tutors', tutorRouter);

  // Booking routes
  const bookingRouter = require('./modules/bookings/booking.routes').default;
  app.use('/api/v1/bookings', bookingRouter);

  // Lesson routes
  const lessonRouter = require('./modules/lessons/lesson.routes').default;
  app.use('/api/v1/lessons', lessonRouter);

  // Material routes
  const materialRouter = require('./modules/materials/material.routes').default;
  app.use('/api/v1/materials', materialRouter);

  // Homework routes
  const homeworkRouter = require('./modules/homework/homework.routes').default;
  app.use('/api/v1/homework', homeworkRouter);

  // Submission routes
  const submissionRouter = require('./modules/submissions/submission.routes').default;
  app.use('/api/v1/submissions', submissionRouter);

  // Messaging routes
  const conversationRouter = require('./modules/messages/conversation.routes').default;
  const messageRouter = require('./modules/messages/message.routes').default;
  app.use('/api/v1/conversations', conversationRouter);
  app.use('/api/v1/messages', messageRouter);

  // Announcement routes
  const announcementRouter = require('./modules/announcements/announcement.routes').default;
  app.use('/api/v1/announcements', announcementRouter);

  // Notification routes
  const notificationRouter = require('./modules/notifications/notification.routes').default;
  app.use('/api/v1/notifications', notificationRouter);

  // Payment routes (with stricter rate limiting)
  const paymentRouter = require('./modules/payments/payment.routes').default;
  app.use('/api/v1/payments', paymentLimiter, paymentRouter);

  // Admin routes
  const adminRouter = require('./modules/admin/admin.routes').default;
  app.use('/api/v1/admin', adminRouter);

  // API documentation
  const swaggerUi = require('swagger-ui-express');
  const swaggerDocs = require('./utils/swagger-docs');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs.default));

  // ==================== Error Handling ====================

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Cannot ${req.method} ${req.path}`,
      path: req.path,
    });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('SIGTERM signal received: closing HTTP server');
    await prisma.$disconnect();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing HTTP server');
    await prisma.$disconnect();
    process.exit(0);
  });

  return app;
};
