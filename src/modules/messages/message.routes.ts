import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.post('/', authenticateJWT, (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Send message - to be implemented' } });
});

router.get('/:messageId', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'Get message - to be implemented' } });
});

export default router;
