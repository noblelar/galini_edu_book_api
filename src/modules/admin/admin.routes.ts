import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { isAdmin } from '../../middleware/authorizeRoles';

const router: Router = express.Router();

// Protected by admin role
router.use(authenticateJWT, isAdmin);

// Tutor verification
router.get('/tutors', (req, res) => {
  res.json({ success: true, data: { message: 'List tutors for verification - to be implemented' } });
});

router.patch('/tutors/:tutorId/verify', (req, res) => {
  res.json({ success: true, data: { message: 'Verify tutor - to be implemented' } });
});

// Admin announcements (global)
router.post('/announcements', (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Create global announcement - to be implemented' } });
});

router.get('/announcements', (req, res) => {
  res.json({ success: true, data: { message: 'List global announcements - to be implemented' } });
});

// Payouts
router.post('/payouts', (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Create payouts - to be implemented' } });
});

router.get('/payouts', (req, res) => {
  res.json({ success: true, data: { message: 'List payouts - to be implemented' } });
});

// Dashboard stats
router.get('/stats', (req, res) => {
  res.json({ success: true, data: { message: 'Dashboard statistics - to be implemented' } });
});

export default router;
