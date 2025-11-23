import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as AppleStrategy } from 'passport-apple';
import { Strategy as OAuth2Strategy } from 'passport-oauth2';

declare module 'passport' {
  namespace Passport {
    interface User {
      id: string;
      email: string;
      roles: string[];
    }
  }
}
import { appConfig } from '../../config/env';
import { AuthService } from './auth.service';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt';
import { prisma } from '../../utils/prisma';

const authService = new AuthService();

export const setupOAuth = () => {
  // Google OAuth Strategy
  if (appConfig.oauth.google.clientId && appConfig.oauth.google.clientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: appConfig.oauth.google.clientId,
          clientSecret: appConfig.oauth.google.clientSecret,
          callbackURL: appConfig.oauth.google.callbackUrl,
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
          try {
            const email = profile.emails?.[0]?.value;
            const firstName = profile.name?.givenName || profile.displayName || '';
            const lastName = profile.name?.familyName || '';

            if (!email) {
              return done(new Error('No email provided by Google'));
            }

            const user = await authService.findOrCreateOAuthUser(
              email,
              firstName,
              lastName,
              'google',
              profile.id,
              'PARENT'
            );

            return done(null, {
              id: user.id,
              email: user.email,
              roles: user.roles,
            });
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  // Apple OAuth Strategy
  if (appConfig.oauth.apple.clientId && appConfig.oauth.apple.teamId) {
    passport.use(
      new AppleStrategy(
        {
          clientID: appConfig.oauth.apple.clientId,
          teamID: appConfig.oauth.apple.teamId,
          keyID: appConfig.oauth.apple.keyId,
          privateKeyString: appConfig.oauth.apple.privateKey,
          callbackURL: appConfig.oauth.apple.callbackUrl,
        },
        async (accessToken: string, refreshToken: string, idToken: string, profile: any, done: any) => {
          try {
            const email = profile.email || profile.id + '@appleid.apple.com';
            const firstName = profile.name?.firstName || 'Apple';
            const lastName = profile.name?.lastName || 'User';

            const user = await authService.findOrCreateOAuthUser(
              email,
              firstName,
              lastName,
              'apple',
              profile.id,
              'PARENT'
            );

            return done(null, {
              id: user.id,
              email: user.email,
              roles: user.roles,
            });
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  // Microsoft OAuth Strategy
  if (appConfig.oauth.microsoft.clientId && appConfig.oauth.microsoft.clientSecret) {
    passport.use(
      'microsoft',
      new OAuth2Strategy(
        {
          authorizationURL: `https://login.microsoftonline.com/${appConfig.oauth.microsoft.tenantId}/oauth2/v2.0/authorize`,
          tokenURL: `https://login.microsoftonline.com/${appConfig.oauth.microsoft.tenantId}/oauth2/v2.0/token`,
          clientID: appConfig.oauth.microsoft.clientId,
          clientSecret: appConfig.oauth.microsoft.clientSecret,
          callbackURL: appConfig.oauth.microsoft.callbackUrl,
          scope: ['openid', 'profile', 'email'],
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
          try {
            // Note: This is a generic implementation. Microsoft profile format may vary
            const email = profile.mail || profile.userPrincipalName || '';
            const firstName = profile.givenName || profile.displayName || '';
            const lastName = profile.surname || '';

            if (!email) {
              return done(new Error('No email provided by Microsoft'));
            }

            const user = await authService.findOrCreateOAuthUser(
              email,
              firstName,
              lastName,
              'microsoft',
              profile.id || profile.oid,
              'PARENT'
            );

            return done(null, {
              id: user.id,
              email: user.email,
              roles: user.roles,
            });
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  // Serialize user
  passport.serializeUser((user: any, done: any) => {
    done(null, user.id);
  });

  // Deserialize user
  passport.deserializeUser(async (id: string, done: any) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          roles: true,
        },
      });

      if (user) {
        done(null, user);
      } else {
        done(null, false);
      }
    } catch (error) {
      done(error);
    }
  });
};

export const generateOAuthTokens = (userId: string, email: string, roles: string[]) => {
  const accessToken = generateAccessToken({ id: userId, email, roles });
  const refreshToken = generateRefreshToken(userId);

  return {
    accessToken,
    refreshToken,
  };
};
