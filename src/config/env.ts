import * as dotenv from 'dotenv';
import { validateEnv } from './validate';

dotenv.config();

const env = validateEnv();

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  database: {
    url: env.DATABASE_URL,
  },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },
  email: {
    from: env.EMAIL_FROM || 'noreply@lessonuk.com',
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === 'true' || false,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    },
    sendGrid: {
      apiKey: env.SENDGRID_API_KEY,
    },
    resend: {
      apiKey: env.RESEND_API_KEY,
    },
  },
  oauth: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackUrl: env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/v1/auth/google/callback',
    },
    apple: {
      clientId: env.APPLE_CLIENT_ID,
      teamId: env.APPLE_TEAM_ID,
      keyId: env.APPLE_KEY_ID,
      privateKey: env.APPLE_PRIVATE_KEY,
      callbackUrl: env.APPLE_CALLBACK_URL || 'http://localhost:3000/api/v1/auth/apple/callback',
    },
    microsoft: {
      clientId: env.MICROSOFT_CLIENT_ID,
      clientSecret: env.MICROSOFT_CLIENT_SECRET,
      tenantId: env.MICROSOFT_TENANT_ID,
      callbackUrl: env.MICROSOFT_CALLBACK_URL || 'http://localhost:3000/api/v1/auth/microsoft/callback',
    },
  },
  stripe: {
    secretKey: env.STRIPE_SECRET_KEY,
    publishableKey: env.STRIPE_PUBLISHABLE_KEY,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET,
  },
  cors: {
    origin: env.CORS_ORIGINS.split(','),
  },
  frontend: {
    url: env.FRONTEND_URL,
  },
  features: {
    emailVerification: env.FEATURE_EMAIL_VERIFICATION === 'true',
    oauthEnabled: env.FEATURE_OAUTH_ENABLED === 'true',
    paymentsEnabled: env.FEATURE_PAYMENTS_ENABLED === 'true',
  },
};
