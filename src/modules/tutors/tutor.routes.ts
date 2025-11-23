import express, { Router } from 'express';
import {
  getTutorProfile,
  updateTutorProfile,
  addSubject,
  listTutors,
  addAvailability,
  getTutorAvailability,
  updateAvailability,
  deleteAvailability,
} from './tutor.controller';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { isTutor, isTutorOrAdmin } from '../../middleware/authorizeRoles';
import { optionalAuth } from '../../middleware/authenticateJWT';

const router: Router = express.Router();

// Public endpoints
router.get('/', optionalAuth, listTutors);

// Tutor profile
router.get('/me', authenticateJWT, isTutor, getTutorProfile);
router.patch('/me', authenticateJWT, isTutor, updateTutorProfile);

// Tutor subjects
router.post('/me/subjects', authenticateJWT, isTutor, addSubject);

// Tutor availability
router.post('/me/availability', authenticateJWT, isTutor, addAvailability);
router.get('/me/availability', authenticateJWT, isTutor, getTutorAvailability);
router.patch('/availability/:availabilityId', authenticateJWT, isTutor, updateAvailability);
router.delete('/availability/:availabilityId', authenticateJWT, isTutor, deleteAvailability);

// Tutor bookings
router.get('/me/bookings', authenticateJWT, isTutor, (req, res) => {
  res.status(200).json({ success: true, data: { message: 'Tutor bookings endpoint - to be implemented' } });
});

export default router;
