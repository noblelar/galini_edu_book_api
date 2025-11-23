import express, { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getCurrentUser,
} from './auth.controller';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { setupOAuth } from './oauth.providers';

const router: Router = express.Router();

// Initialize OAuth
setupOAuth();

// Public endpoints
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/register', register);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/login', login);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/refresh-token', refreshToken);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/forgot-password', forgotPassword);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/reset-password', resetPassword);

// Protected endpoints
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.get('/me', authenticateJWT, getCurrentUser);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/change-password', authenticateJWT, changePassword);
// @ts-ignore - Request/AuthenticatedRequest type mismatch with Express
router.post('/logout', authenticateJWT, logout);

// OAuth routes
router.get('/google', (req, res, next) => {
  // This will be handled by passport
  res.status(200).json({ message: 'Google OAuth endpoint' });
});

router.get('/google/callback', (req, res, next) => {
  // This will be handled by passport
  res.status(200).json({ message: 'Google OAuth callback - to be implemented with Passport' });
});

router.get('/apple', (req, res, next) => {
  res.status(200).json({ message: 'Apple OAuth endpoint' });
});

router.get('/apple/callback', (req, res, next) => {
  res.status(200).json({ message: 'Apple OAuth callback - to be implemented with Passport' });
});

router.get('/microsoft', (req, res, next) => {
  res.status(200).json({ message: 'Microsoft OAuth endpoint' });
});

router.get('/microsoft/callback', (req, res, next) => {
  res.status(200).json({ message: 'Microsoft OAuth callback - to be implemented with Passport' });
});

export default router;
