import express, { Router } from 'express';
import {
  getMe,
  updateMe,
  getUser,
  listUsers,
  assignRoles,
  deleteUser,
} from './user.controller';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { isAdmin } from '../../middleware/authorizeRoles';

const router: Router = express.Router();

// Protected endpoints
router.get('/me', authenticateJWT, getMe);
router.patch('/me', authenticateJWT, updateMe);

// Admin endpoints
router.get('/', authenticateJWT, isAdmin, listUsers);
router.get('/:id', authenticateJWT, isAdmin, getUser);
router.patch('/:id/roles', authenticateJWT, isAdmin, assignRoles);
router.delete('/:id', authenticateJWT, isAdmin, deleteUser);

export default router;
