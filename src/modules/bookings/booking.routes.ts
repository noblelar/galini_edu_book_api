import express, { Router } from 'express';
import {
  createBooking,
  getBooking,
  listBookings,
  updateBooking,
  cancelBooking,
} from './booking.controller';
import { authenticateJWT } from '../../middleware/authenticateJWT';
import { isParent, isTutor } from '../../middleware/authorizeRoles';

const router: Router = express.Router();

// Booking endpoints
router.post('/', authenticateJWT, createBooking);
router.get('/', authenticateJWT, listBookings);
router.get('/:bookingId', authenticateJWT, getBooking);
router.patch('/:bookingId', authenticateJWT, updateBooking);
router.delete('/:bookingId', authenticateJWT, cancelBooking);

export default router;
