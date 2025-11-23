import { prisma } from '../../utils/prisma';
import { ApiError } from '../../utils/error-handler';
import {
  UpdateTutorInput,
  AddTutorSubjectInput,
  UpdateAvailabilityInput,
  VerifyTutorInput,
} from './tutor.schemas';

export class TutorService {
  async getTutorProfile(userId: string) {
    const tutor = await prisma.tutor.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phoneNumber: true,
            profileImageUrl: true,
          },
        },
        subjects: true,
        availability: true,
      },
    });

    if (!tutor) {
      throw new ApiError(404, 'Tutor profile not found');
    }

    return tutor;
  }

  async updateTutor(userId: string, input: UpdateTutorInput) {
    const tutor = await prisma.tutor.update({
      where: { userId },
      data: input,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return tutor;
  }

  async addSubject(userId: string, input: AddTutorSubjectInput) {
    const tutor = await prisma.tutor.findUnique({
      where: { userId },
    });

    if (!tutor) {
      throw new ApiError(404, 'Tutor not found');
    }

    const subject = await prisma.tutorSubject.create({
      data: {
        tutorId: tutor.id,
        subject: input.subject,
        level: input.level,
        hourlyRate: input.hourlyRate,
      },
    });

    return subject;
  }

  async listTutors(filters?: { subject?: string; page?: number; limit?: number }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      verificationStatus: 'APPROVED',
    };

    if (filters?.subject) {
      where.subjects = {
        some: {
          subject: {
            contains: filters.subject,
            mode: 'insensitive',
          },
        },
      };
    }

    const [tutors, total] = await Promise.all([
      prisma.tutor.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              profileImageUrl: true,
            },
          },
          subjects: true,
        },
        skip,
        take: limit,
        orderBy: { averageRating: 'desc' },
      }),
      prisma.tutor.count({ where }),
    ]);

    return {
      data: tutors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async addAvailability(userId: string, input: UpdateAvailabilityInput) {
    const tutor = await prisma.tutor.findUnique({
      where: { userId },
    });

    if (!tutor) {
      throw new ApiError(404, 'Tutor not found');
    }

    const availability = await prisma.tutorAvailability.create({
      data: {
        tutorId: tutor.id,
        userId,
        dayOfWeek: input.dayOfWeek,
        startTime: input.startTime,
        endTime: input.endTime,
        isAvailable: input.isAvailable,
      },
    });

    return availability;
  }

  async getTutorAvailability(userId: string) {
    const availability = await prisma.tutorAvailability.findMany({
      where: { userId },
      orderBy: { dayOfWeek: 'asc' },
    });

    return availability;
  }

  async updateAvailability(availabilityId: string, input: UpdateAvailabilityInput, userId: string) {
    const availability = await prisma.tutorAvailability.findUnique({
      where: { id: availabilityId },
    });

    if (!availability) {
      throw new ApiError(404, 'Availability slot not found');
    }

    if (availability.userId !== userId) {
      throw new ApiError(403, 'Not authorized to update this availability');
    }

    const updated = await prisma.tutorAvailability.update({
      where: { id: availabilityId },
      data: input,
    });

    return updated;
  }

  async deleteAvailability(availabilityId: string, userId: string) {
    const availability = await prisma.tutorAvailability.findUnique({
      where: { id: availabilityId },
    });

    if (!availability) {
      throw new ApiError(404, 'Availability slot not found');
    }

    if (availability.userId !== userId) {
      throw new ApiError(403, 'Not authorized to delete this availability');
    }

    await prisma.tutorAvailability.delete({
      where: { id: availabilityId },
    });

    return { message: 'Availability deleted' };
  }
}
