import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.get('/', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'List lessons - to be implemented' } });
});

router.get('/:lessonId', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'Get lesson - to be implemented' } });
});

router.post('/', authenticateJWT, (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Create lesson - to be implemented' } });
});

export default router;
