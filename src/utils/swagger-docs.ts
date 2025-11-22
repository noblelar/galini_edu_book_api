import { appConfig } from '../config/env';

export default {
  openapi: '3.0.0',
  info: {
    title: 'LessonUK Tutoring Platform API',
    version: '1.0.0',
    description: 'Production-ready REST API for LessonUK tutoring platform with PostgreSQL, JWT Auth, OAuth, and email workflows',
    contact: {
      name: 'LessonUK Support',
      email: 'support@lessonuk.com',
    },
  },
  servers: [
    {
      url: appConfig.frontend.url.replace(/\/$/, '') + '/api/v1',
      description: 'API Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Authorization header using the Bearer scheme',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: {
            type: 'object',
            properties: {
              statusCode: { type: 'number' },
              message: { type: 'string' },
              errors: { type: 'array' },
            },
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          roles: { type: 'array', items: { type: 'string' } },
          emailVerified: { type: 'boolean' },
          profileImageUrl: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthToken: {
        type: 'object',
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      Booking: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string', enum: ['ONE_TO_ONE', 'GROUP'] },
          status: { type: 'string' },
          subject: { type: 'string' },
          startTime: { type: 'string', format: 'date-time' },
          endTime: { type: 'string', format: 'date-time' },
          tutorId: { type: 'string' },
          parentId: { type: 'string' },
        },
      },
      Lesson: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          subject: { type: 'string' },
          status: { type: 'string' },
          tutorId: { type: 'string' },
          startTime: { type: 'string', format: 'date-time' },
          endTime: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: {
          '200': {
            description: 'Server is running',
          },
        },
      },
    },
    '/version': {
      get: {
        summary: 'API version',
        responses: {
          '200': {
            description: 'API version info',
          },
        },
      },
    },
  },
};
