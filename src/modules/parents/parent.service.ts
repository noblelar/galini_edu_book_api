import { prisma } from '../../utils/prisma';
import { ApiError } from '../../utils/error-handler';
import { UpdateParentInput, CreateStudentInput } from './parent.schemas';
import { generateRandomPassword, hashPassword } from '../../utils/password';

export class ParentService {
  async getParentProfile(userId: string) {
    const parent = await prisma.parent.findUnique({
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
        students: {
          select: {
            id: true,
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
            yearGroup: true,
            schoolName: true,
            subjects: true,
          },
        },
      },
    });

    if (!parent) {
      throw new ApiError(404, 'Parent profile not found');
    }

    return parent;
  }

  async updateParent(userId: string, input: UpdateParentInput) {
    const parent = await prisma.parent.update({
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

    return parent;
  }

  async createStudent(parentId: string, userId: string, input: CreateStudentInput) {
    // Verify parent exists
    const parent = await prisma.parent.findUnique({
      where: { userId },
    });

    if (!parent) {
      throw new ApiError(404, 'Parent not found');
    }

    // Create student user
    const studentUser = await prisma.user.create({
      data: {
        email: `${input.firstName.toLowerCase()}.${input.lastName.toLowerCase()}.${Date.now()}@students.lessonuk.com`,
        firstName: input.firstName,
        lastName: input.lastName,
        roles: ['STUDENT'],
        authProvider: 'local',
        emailVerified: false,
      },
    });

    // Create student profile
    const student = await prisma.student.create({
      data: {
        userId: studentUser.id,
        parentId,
        yearGroup: input.yearGroup,
        schoolName: input.schoolName,
        subjects: input.subjects || [],
        learningObjectives: input.learningObjectives,
      },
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

    // Update parent's numberOfChildren
    await prisma.parent.update({
      where: { userId },
      data: {
        numberOfChildren: {
          increment: 1,
        },
      },
    });

    return student;
  }

  async listStudents(userId: string) {
    const students = await prisma.student.findMany({
      where: {
        parent: {
          userId,
        },
      },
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
      },
    });

    return students;
  }

  async getStudent(studentId: string, parentId: string) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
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
      },
    });

    if (!student) {
      throw new ApiError(404, 'Student not found');
    }

    // Verify parent owns this student
    if (student.parentId !== parentId) {
      throw new ApiError(403, 'Not authorized to access this student');
    }

    return student;
  }

  async updateStudent(studentId: string, input: CreateStudentInput, parentId: string) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new ApiError(404, 'Student not found');
    }

    if (student.parentId !== parentId) {
      throw new ApiError(403, 'Not authorized to update this student');
    }

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: {
        yearGroup: input.yearGroup,
        schoolName: input.schoolName,
        subjects: input.subjects || [],
        learningObjectives: input.learningObjectives,
      },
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

    return updated;
  }
}
