import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.post('/create-checkout-session', authenticateJWT, (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Create checkout session - to be implemented' } });
});

router.post('/webhook', (req, res) => {
  res.json({ success: true, data: { message: 'Stripe webhook - to be implemented' } });
});

router.get('/history', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'Payment history - to be implemented' } });
});

export default router;
