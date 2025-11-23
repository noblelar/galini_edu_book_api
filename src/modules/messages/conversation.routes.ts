import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.get('/', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'List conversations - to be implemented' } });
});

router.post('/', authenticateJWT, (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Create conversation - to be implemented' } });
});

router.get('/:conversationId/messages', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'List messages - to be implemented' } });
});

export default router;
