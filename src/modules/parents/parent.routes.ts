import express, { Router } from 'express';
import {
  getParentProfile,
  updateParentProfile,
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
} from './parent.controller';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { isParent } from '../../middleware/authorizeRoles';

const router: Router = express.Router();

// Parent profile
router.get('/me', authenticateJWT, isParent, getParentProfile);
router.patch('/me', authenticateJWT, isParent, updateParentProfile);

// Student management
router.post('/students', authenticateJWT, isParent, createStudent);
router.get('/students', authenticateJWT, isParent, listStudents);
router.get('/students/:studentId', authenticateJWT, isParent, getStudent);
router.patch('/students/:studentId', authenticateJWT, isParent, updateStudent);

export default router;
