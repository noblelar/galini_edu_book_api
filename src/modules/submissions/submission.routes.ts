import express, { Router } from 'express';
import { authenticateJWT } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

router.get('/', authenticateJWT, (req, res) => {
  res.json({ success: true, data: { message: 'List submissions - to be implemented' } });
});

router.post('/', authenticateJWT, (req, res) => {
  res.status(201).json({ success: true, data: { message: 'Submit homework - to be implemented' } });
});

export default router;
