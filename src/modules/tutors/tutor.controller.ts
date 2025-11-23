import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticateJWT';
import { asyncHandler } from '../../utils/error-handler';
import {
  updateTutorSchema,
  addTutorSubjectSchema,
  updateAvailabilitySchema,
} from './tutor.schemas';
import { TutorService } from './tutor.service';

const tutorService = new TutorService();

export const getTutorProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const profile = await tutorService.getTutorProfile(req.user.id);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

export const updateTutorProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = updateTutorSchema.parse(req.body);
  const profile = await tutorService.updateTutor(req.user.id, input);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

export const addSubject = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = addTutorSubjectSchema.parse(req.body);
  const subject = await tutorService.addSubject(req.user.id, input);

  res.status(201).json({
    success: true,
    data: subject,
  });
});

export const listTutors = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { subject, page, limit } = req.query;
  const result = await tutorService.listTutors({
    subject: subject as string,
    page: page ? parseInt(page as string) : 1,
    limit: limit ? parseInt(limit as string) : 20,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export const addAvailability = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = updateAvailabilitySchema.parse(req.body);
  const availability = await tutorService.addAvailability(req.user.id, input);

  res.status(201).json({
    success: true,
    data: availability,
  });
});

export const getTutorAvailability = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const availability = await tutorService.getTutorAvailability(req.user.id);

  res.status(200).json({
    success: true,
    data: availability,
  });
});

export const updateAvailability = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { availabilityId } = req.params as { availabilityId: string };
  const input = updateAvailabilitySchema.parse(req.body);
  const availability = await tutorService.updateAvailability(availabilityId, input, req.user.id);

  res.status(200).json({
    success: true,
    data: availability,
  });
});

export const deleteAvailability = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { availabilityId } = req.params as { availabilityId: string };
  const result = await tutorService.deleteAvailability(availabilityId, req.user.id);

  res.status(200).json({
    success: true,
    data: result,
  });
});
