import { prisma } from '../../utils/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { hashPassword, verifyPassword } from '../../utils/password';
import { ApiError } from '../../utils/error-handler';
import { EmailService } from '../../services/email.service';
import crypto from 'crypto';
import { RegisterInput, LoginInput, ChangePasswordInput } from './auth.schemas';

const emailService = new EmailService();

export class AuthService {
  async register(input: RegisterInput) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ApiError(409, 'Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(input.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        phoneNumber: input.phoneNumber || null,
        roles: [input.role],
        authProvider: 'local',
      },
    });

    // Create profile based on role
    if (input.role === 'PARENT') {
      await prisma.parent.create({
        data: {
          userId: user.id,
        },
      });
    } else if (input.role === 'TUTOR') {
      await prisma.tutor.create({
        data: {
          userId: user.id,
        },
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      roles: user.roles,
    });

    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail({
        email: user.email,
        firstName: user.firstName,
        role: input.role,
      });
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      // Don't fail the registration if email fails
    }

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
      },
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (!user || !user.passwordHash) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
      roles: user.roles,
    });

    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
      },
    };
  }

  async refreshAccessToken(refreshToken: string) {
    // Verify token exists and is not revoked
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!storedToken || storedToken.revokedAt) {
      throw new ApiError(401, 'Invalid or revoked refresh token');
    }

    // Check if token is expired
    if (storedToken.expiresAt < new Date()) {
      throw new ApiError(401, 'Refresh token has expired');
    }

    // Verify token signature
    try {
      const decoded = verifyRefreshToken(refreshToken);
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user) {
        throw new ApiError(401, 'User not found');
      }

      // Generate new access token
      const newAccessToken = generateAccessToken({
        id: user.id,
        email: user.email,
        roles: user.roles,
      });

      return {
        accessToken: newAccessToken,
      };
    } catch (error) {
      throw new ApiError(401, 'Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      // Revoke specific refresh token
      await prisma.refreshToken.updateMany({
        where: {
          token: refreshToken,
          userId,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    } else {
      // Revoke all refresh tokens for user
      await prisma.refreshToken.updateMany({
        where: {
          userId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    return { message: 'Logged out successfully' };
  }

  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      // For security, don't reveal if email exists
      return { message: 'If email exists, a password reset link has been sent' };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetTokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    });

    // Send email
    try {
      await emailService.sendPasswordResetEmail({
        email: user.email,
        firstName: user.firstName,
        resetToken,
      });
    } catch (error) {
      console.error('Failed to send password reset email:', error);
    }

    return { message: 'If email exists, a password reset link has been sent' };
  }

  async resetPassword(resetToken: string, newPassword: string) {
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: resetTokenHash,
        passwordResetExpiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError(400, 'Invalid or expired reset token');
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
      },
    });

    // Revoke all existing refresh tokens
    await prisma.refreshToken.updateMany({
      where: { userId: user.id },
      data: { revokedAt: new Date() },
    });

    // Send confirmation email
    try {
      await emailService.sendPasswordResetConfirmationEmail({
        email: user.email,
        firstName: user.firstName,
      });
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
    }

    return { message: 'Password reset successfully' };
  }

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.passwordHash) {
      throw new ApiError(404, 'User not found');
    }

    // Verify current password
    const isPasswordValid = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await hashPassword(input.newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    // Revoke all existing refresh tokens
    await prisma.refreshToken.updateMany({
      where: { userId },
      data: { revokedAt: new Date() },
    });

    return { message: 'Password changed successfully' };
  }

  async findOrCreateOAuthUser(
    email: string,
    firstName: string,
    lastName: string,
    provider: string,
    providerId: string,
    role: 'PARENT' | 'TUTOR' = 'PARENT'
  ) {
    // Try to find existing user by email
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (user) {
      // Update OAuth info if not already set
      if (!user.authProvider || user.authProvider === 'local') {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            authProvider: provider,
            providerId,
          },
        });
      }
    } else {
      // Create new user
      user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          firstName,
          lastName,
          roles: [role],
          authProvider: provider,
          providerId,
          emailVerified: true, // OAuth users are verified
        },
      });

      // Create profile based on role
      if (role === 'PARENT') {
        await prisma.parent.create({
          data: { userId: user.id },
        });
      } else if (role === 'TUTOR') {
        await prisma.tutor.create({
          data: { userId: user.id },
        });
      }

      // Send welcome email
      try {
        await emailService.sendWelcomeEmail({
          email: user.email,
          firstName: user.firstName,
          role,
        });
      } catch (error) {
        console.error('Failed to send welcome email:', error);
      }
    }

    return user;
  }
}
