import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticateJWT';
import { asyncHandler } from '../../utils/error-handler';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  RegisterInput,
  LoginInput,
} from './auth.schemas';
import { AuthService } from './auth.service';

const authService = new AuthService();

export const register = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const input = registerSchema.parse(req.body);
  const result = await authService.register(input);
  
  res.status(201).json({
    success: true,
    data: result,
  });
});

export const login = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const refreshToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { refreshToken } = refreshTokenSchema.parse(req.body);
  const result = await authService.refreshAccessToken(refreshToken);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const refreshToken = req.body.refreshToken;
  const result = await authService.logout(req.user.id, refreshToken);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const forgotPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  const result = await authService.requestPasswordReset(email);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const resetPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { token, password } = resetPasswordSchema.parse(req.body);
  const result = await authService.resetPassword(token, password);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = changePasswordSchema.parse(req.body);
  const result = await authService.changePassword(req.user.id, input);
  
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getCurrentUser = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  res.status(200).json({
    success: true,
    data: req.user,
  });
});

// OAuth callbacks - these will be implemented in the routes
export const googleCallback = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Implemented in routes with passport
  res.status(200).json({
    success: true,
    data: {
      message: 'Google authentication will be handled by Passport',
    },
  });
});

export const appleCallback = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Implemented in routes with passport
  res.status(200).json({
    success: true,
    data: {
      message: 'Apple authentication will be handled by Passport',
    },
  });
});

export const microsoftCallback = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Implemented in routes with passport
  res.status(200).json({
    success: true,
    data: {
      message: 'Microsoft authentication will be handled by Passport',
    },
  });
});
