import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticateJWT';
import { asyncHandler } from '../../utils/error-handler';
import { updateParentSchema, createStudentSchema } from './parent.schemas';
import { ParentService } from './parent.service';

const parentService = new ParentService();

export const getParentProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const profile = await parentService.getParentProfile(req.user.id);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

export const updateParentProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const input = updateParentSchema.parse(req.body);
  const profile = await parentService.updateParent(req.user.id, input);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

export const createStudent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  // Get parent ID
  const parent = await require('./parent.service').parentService.getParentProfile?.(req.user.id);
  const parentId = parent?.id;
  if (!parentId) {
    return res.status(400).json({ success: false, error: { message: 'Parent profile not found' } });
  }

  const input = createStudentSchema.parse(req.body);
  const student = await parentService.createStudent(parentId, req.user.id, input);

  res.status(201).json({
    success: true,
    data: student,
  });
});

export const listStudents = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const students = await parentService.listStudents(req.user.id);

  res.status(200).json({
    success: true,
    data: students,
  });
});

export const getStudent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { studentId } = req.params;
  const parent = await require('./parent.service').parentService.getParentProfile?.(req.user.id);
  const parentId = parent?.id;

  if (!parentId) {
    return res.status(400).json({ success: false, error: { message: 'Parent profile not found' } });
  }

  const student = await parentService.getStudent(studentId, parentId);

  res.status(200).json({
    success: true,
    data: student,
  });
});

export const updateStudent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: { message: 'Not authenticated' } });
  }

  const { studentId } = req.params;
  const parent = await require('./parent.service').parentService.getParentProfile?.(req.user.id);
  const parentId = parent?.id;

  if (!parentId) {
    return res.status(400).json({ success: false, error: { message: 'Parent profile not found' } });
  }

  const input = createStudentSchema.parse(req.body);
  const student = await parentService.updateStudent(studentId, input, parentId);

  res.status(200).json({
    success: true,
    data: student,
  });
});
