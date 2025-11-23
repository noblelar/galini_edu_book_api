import { Response, Request } from 'express';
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

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const result = await authService.register(input);

  res.status(201).json({
    success: true,
    data: result,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = refreshTokenSchema.parse(req.body);
  const result = await authService.refreshAccessToken(refreshToken);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  if (!authReq.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const refreshToken = req.body.refreshToken;
  const result = await authService.logout(authReq.user.id, refreshToken);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  const result = await authService.requestPasswordReset(email);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = resetPasswordSchema.parse(req.body);
  const result = await authService.resetPassword(token, password);

  res.status(200).json({
    success: true,
    data: result,
  });
});

// @ts-ignore
export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  if (!authReq.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = changePasswordSchema.parse(req.body);
  const result = await authService.changePassword(authReq.user.id, input);

  res.status(200).json({
    success: true,
    data: result,
  });
});

// @ts-ignore
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  const authReq = req as any;
  if (!authReq.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  res.status(200).json({
    success: true,
    data: authReq.user,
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
