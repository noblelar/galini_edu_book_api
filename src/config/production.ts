import { config as defaultConfig } from './default';

export const productionConfig = {
  ...defaultConfig,
  node_env: 'production',

  // Enforce strict requirements in production
  jwt: {
    ...defaultConfig.jwt,
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
  },

  email: {
    ...defaultConfig.email,
    from: process.env.EMAIL_FROM || 'noreply@lessonuk.com',
  },

  oauth: {
    ...defaultConfig.oauth,
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackUrl: process.env.GOOGLE_CALLBACK_URL || '',
    },
    apple: {
      clientId: process.env.APPLE_CLIENT_ID || '',
      teamId: process.env.APPLE_TEAM_ID || '',
      keyId: process.env.APPLE_KEY_ID || '',
      privateKey: process.env.APPLE_PRIVATE_KEY || '',
      callbackUrl: process.env.APPLE_CALLBACK_URL || '',
    },
    microsoft: {
      clientId: process.env.MICROSOFT_CLIENT_ID || '',
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
      tenantId: process.env.MICROSOFT_TENANT_ID || 'common',
      callbackUrl: process.env.MICROSOFT_CALLBACK_URL || '',
    },
  },

  stripe: {
    ...defaultConfig.stripe,
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  features: {
    emailVerification: true,
    oauthEnabled: true,
    paymentsEnabled: true,
  },
};
