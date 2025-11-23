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
router.post('/register', register as any);
router.post('/login', login as any);
router.post('/refresh-token', refreshToken as any);
router.post('/forgot-password', forgotPassword as any);
router.post('/reset-password', resetPassword as any);

// Protected endpoints
router.get('/me', authenticateJWT, getCurrentUser as any);
router.post('/change-password', authenticateJWT, changePassword as any);
router.post('/logout', authenticateJWT, logout as any);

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
