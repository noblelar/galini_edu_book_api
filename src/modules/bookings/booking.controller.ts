import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticateJWT';
import { asyncHandler } from '../../utils/error-handler';
import { createBookingSchema, updateBookingSchema, cancelBookingSchema } from './booking.schemas';
import { BookingService } from './booking.service';

const bookingService = new BookingService();

export const createBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = createBookingSchema.parse(req.body);
  const booking = await bookingService.createBooking(req.user.id, input);

  res.status(201).json({
    success: true,
    data: booking,
  });
});

export const getBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { bookingId } = req.params;
  const booking = await bookingService.getBooking(bookingId);

  res.status(200).json({
    success: true,
    data: booking,
  });
});

export const listBookings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { status, page, limit } = req.query;
  const result = await bookingService.listBookings(req.user.id, req.user.roles[0], {
    status: status as string,
    page: page ? parseInt(page as string) : 1,
    limit: limit ? parseInt(limit as string) : 20,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export const updateBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { bookingId } = req.params as { bookingId: string };
  const input = updateBookingSchema.parse(req.body);
  const booking = await bookingService.updateBooking(bookingId, req.user.id, input);

  res.status(200).json({
    success: true,
    data: booking,
  });
});

export const cancelBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { bookingId } = req.params as { bookingId: string };
  const input = cancelBookingSchema.parse(req.body);
  const booking = await bookingService.cancelBooking(bookingId, req.user.id, input);

  res.status(200).json({
    success: true,
    data: booking,
  });
});
