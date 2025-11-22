import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.get('/', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'List notifications - to be implemented' } });
});

router.patch('/:notificationId/read', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'Mark notification as read - to be implemented' } });
});

router.patch('/read-all', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'Mark all notifications as read - to be implemented' } });
});

export default router;
