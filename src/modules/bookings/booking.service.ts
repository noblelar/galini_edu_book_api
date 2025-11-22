import { prisma } from '../../utils/prisma';
import { ApiError } from '../../utils/error-handler';
import { EmailService } from '../../services/email.service';
import { CreateBookingInput, UpdateBookingInput, CancelBookingInput } from './booking.schemas';
import { hashPassword } from '../../utils/password';
import crypto from 'crypto';

const emailService = new EmailService();

export class BookingService {
  async createBooking(createdById: string, input: CreateBookingInput) {
    // Validate tutor exists
    const tutor = await prisma.user.findUnique({
      where: { id: input.tutorId },
    });

    if (!tutor || !tutor.roles.includes('TUTOR')) {
      throw new ApiError(400, 'Invalid tutor');
    }

    // Get or create parent
    let parentId: string;
    let parentEmail = input.parentEmail;

    const parent = await prisma.user.findUnique({
      where: { id: createdById },
    });

    if (parent?.roles.includes('PARENT')) {
      parentId = createdById;
      parentEmail = parent.email;
    } else {
      // Auto-create parent user if email provided
      if (!input.parentEmail) {
        throw new ApiError(400, 'Parent email required');
      }

      let parentUser = await prisma.user.findUnique({
        where: { email: input.parentEmail.toLowerCase() },
      });

      if (!parentUser) {
        const tempPassword = crypto.randomBytes(12).toString('hex');
        parentUser = await prisma.user.create({
          data: {
            email: input.parentEmail.toLowerCase(),
            firstName: 'Parent',
            lastName: 'User',
            passwordHash: await hashPassword(tempPassword),
            roles: ['PARENT'],
            authProvider: 'local',
          },
        });

        await prisma.parent.create({
          data: { userId: parentUser.id },
        });
      }

      parentId = parentUser.id;
    }

    // Check for double-booking
    const existingBooking = await prisma.booking.findFirst({
      where: {
        tutorId: input.tutorId,
        startTime: new Date(input.startTime),
        status: {
          in: ['CONFIRMED', 'PENDING'],
        },
      },
    });

    if (existingBooking) {
      throw new ApiError(409, 'Tutor is not available at this time');
    }

    // Create booking
    const endTime = new Date(new Date(input.startTime).getTime() + (input.duration || 120) * 60000);

    const booking = await prisma.booking.create({
      data: {
        type: input.type,
        status: 'PENDING',
        parentId,
        tutorId: input.tutorId,
        createdById,
        subject: input.subject,
        topic: input.topic,
        level: input.level,
        startTime: new Date(input.startTime),
        endTime,
        duration: input.duration || 120,
        location: input.location,
        meetingLink: input.meetingLink,
        notes: input.notes,
        specialRequirements: input.specialRequirements,
      },
      include: {
        parent: {
          include: {
            user: { select: { firstName: true, email: true } },
          },
        },
        tutor: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    // Add students to group booking
    if (input.type === 'GROUP' && input.studentIds && input.studentIds.length > 0) {
      for (const studentId of input.studentIds.slice(0, 5)) {
        // Max 5 students
        const student = await prisma.student.findUnique({
          where: { id: studentId },
        });

        if (student) {
          await prisma.bookingStudent.create({
            data: {
              bookingId: booking.id,
              studentId,
              userId: student.userId,
            },
          });
        }
      }
    }

    // Send confirmation emails
    try {
      const parentName = booking.parent.user?.firstName || 'Parent';
      await emailService.sendBookingConfirmationEmail({
        email: booking.parent.user?.email || parentEmail || '',
        firstName: parentName,
        subject: booking.subject,
        tutorName: `${tutor.firstName} ${tutor.lastName}`,
        startTime: booking.startTime,
        endTime: booking.endTime,
        topic: booking.topic,
        meetingLink: booking.meetingLink,
      });

      await emailService.sendBookingConfirmationEmail({
        email: tutor.email,
        firstName: tutor.firstName,
        subject: booking.subject,
        tutorName: 'You',
        startTime: booking.startTime,
        endTime: booking.endTime,
        topic: booking.topic,
        meetingLink: booking.meetingLink,
      });
    } catch (error) {
      console.error('Failed to send booking confirmation emails:', error);
    }

    return booking;
  }

  async getBooking(bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        parent: true,
        tutor: { select: { firstName: true, lastName: true, email: true } },
        students: {
          include: {
            student: true,
          },
        },
      },
    });

    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }

    return booking;
  }

  async listBookings(userId: string, userRole: string, filters?: { status?: string; page?: number; limit?: number }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    let where: any = {};

    if (userRole === 'PARENT') {
      where.parentId = userId;
    } else if (userRole === 'TUTOR') {
      where.tutorId = userId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          parent: { select: { firstName: true, lastName: true } },
          tutor: { select: { firstName: true, lastName: true } },
        },
        skip,
        take: limit,
        orderBy: { startTime: 'asc' },
      }),
      prisma.booking.count({ where }),
    ]);

    return {
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async updateBooking(bookingId: string, userId: string, input: UpdateBookingInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }

    if (booking.parentId !== userId && booking.tutorId !== userId) {
      throw new ApiError(403, 'Not authorized to update this booking');
    }

    const oldStartTime = booking.startTime;
    const updatedData: any = { ...input };

    if (input.startTime) {
      updatedData.startTime = new Date(input.startTime);
      if (input.duration) {
        updatedData.endTime = new Date(new Date(input.startTime).getTime() + input.duration * 60000);
      }
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: updatedData,
      include: {
        parent: {
          include: {
            user: { select: { firstName: true, email: true } },
          },
        },
        tutor: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    // Send reschedule emails
    if (input.startTime && oldStartTime !== new Date(input.startTime)) {
      try {
        const tutor = await prisma.user.findUnique({ where: { id: booking.tutorId } });
        const parentEmail = updated.parent.user?.email;

        await emailService.sendBookingRescheduleEmail({
          email: parentEmail || '',
          firstName: updated.parent.user?.firstName || 'Parent',
          subject: updated.subject,
          tutorName: `${updated.tutor.firstName} ${updated.tutor.lastName}`,
          oldStartTime,
          newStartTime: updated.startTime,
          newEndTime: updated.endTime,
          meetingLink: updated.meetingLink,
        });
      } catch (error) {
        console.error('Failed to send reschedule email:', error);
      }
    }

    return updated;
  }

  async cancelBooking(bookingId: string, userId: string, input?: CancelBookingInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        parent: {
          include: {
            user: { select: { firstName: true, email: true } },
          },
        },
        tutor: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }

    if (booking.parentId !== userId && booking.tutorId !== userId) {
      throw new ApiError(403, 'Not authorized to cancel this booking');
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });

    // Send cancellation emails
    try {
      const parentEmail = booking.parent.user?.email;

      await emailService.sendBookingCancellationEmail({
        email: parentEmail || '',
        firstName: booking.parent.user?.firstName || 'Parent',
        subject: booking.subject,
        tutorName: `${booking.tutor.firstName} ${booking.tutor.lastName}`,
        startTime: booking.startTime,
        reason: input?.reason || '',
      });

      await emailService.sendBookingCancellationEmail({
        email: booking.tutor.email,
        firstName: booking.tutor.firstName,
        subject: booking.subject,
        tutorName: 'this booking',
        startTime: booking.startTime,
        reason: input?.reason || '',
      });
    } catch (error) {
      console.error('Failed to send cancellation emails:', error);
    }

    return updated;
  }
}
