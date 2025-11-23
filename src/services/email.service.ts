import nodemailer from 'nodemailer';
import { appConfig } from '../config/env';

interface EmailOptions {
  email: string;
  firstName?: string;
  lastName?: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export class EmailService {
  private transporter: any;

  constructor() {
    if (appConfig.email.sendGrid.apiKey) {
      // SendGrid configuration
      this.transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: appConfig.email.sendGrid.apiKey,
        },
      });
    } else if (appConfig.email.smtp.host && appConfig.email.smtp.auth.user) {
      // SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: appConfig.email.smtp.host,
        port: appConfig.email.smtp.port || 587,
        secure: appConfig.email.smtp.secure || false,
        auth: appConfig.email.smtp.auth,
      });
    } else {
      // Development mode without real email
      this.transporter = null;
    }
  }

  private async send(options: EmailOptions): Promise<void> {
    if (!this.transporter) {
      console.log('[EMAIL DEBUG]', {
        to: options.email,
        subject: options.subject,
        content: options.htmlContent.substring(0, 100) + '...',
      });
      return;
    }

    try {
      await this.transporter.sendMail({
        from: appConfig.email.from,
        to: options.email,
        subject: options.subject,
        html: options.htmlContent,
        text: options.textContent,
      });
    } catch (error) {
      console.error('Email send failed:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(options: {
    email: string;
    firstName: string;
    role: string;
  }): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to LessonUK! 👋</h2>
        <p>Hi ${options.firstName},</p>
        <p>Thank you for signing up to LessonUK, the platform connecting ${
          options.role === 'TUTOR' ? 'expert tutors' : 'students'
        } with ${options.role === 'TUTOR' ? 'eager learners' : 'qualified tutors'}.</p>
        <p>Your account is now active and ready to use. ${
          options.role === 'TUTOR'
            ? 'Start by completing your profile and adding your subjects.'
            : 'Browse available tutors and book your first lesson.'
        }</p>
        <p>If you have any questions, our support team is here to help!</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: 'Welcome to LessonUK!',
      htmlContent,
    });
  }

  async sendPasswordResetEmail(options: {
    email: string;
    firstName: string;
    resetToken: string;
  }): Promise<void> {
    const resetLink = `${appConfig.frontend.url}/reset-password?token=${options.resetToken}`;

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Reset Your Password</h2>
        <p>Hi ${options.firstName},</p>
        <p>We received a request to reset your password. Click the link below to create a new password.</p>
        <p>
          <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p>This link will expire in 30 minutes.</p>
        <p>If you didn't request this, you can safely ignore this email.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: 'Reset Your LessonUK Password',
      htmlContent,
    });
  }

  async sendPasswordResetConfirmationEmail(options: {
    email: string;
    firstName: string;
  }): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Changed Successfully ✓</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your password has been successfully changed.</p>
        <p>If you didn't make this change, please contact our support team immediately.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: 'Your LessonUK Password Has Been Changed',
      htmlContent,
    });
  }

  async sendBookingConfirmationEmail(options: {
    email: string;
    firstName: string;
    subject: string;
    tutorName: string;
    studentName?: string;
    startTime: Date;
    endTime: Date;
    topic?: string;
    meetingLink?: string;
  }): Promise<void> {
    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const startTimeStr = dateFormatter.format(options.startTime);
    const endTimeStr = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(options.endTime);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Booking Confirmed ✓</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your lesson booking has been confirmed!</p>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Lesson Details:</strong></p>
          <p><strong>Subject:</strong> ${options.subject}</p>
          <p><strong>Tutor:</strong> ${options.tutorName}</p>
          ${options.studentName ? `<p><strong>Student:</strong> ${options.studentName}</p>` : ''}
          ${options.topic ? `<p><strong>Topic:</strong> ${options.topic}</p>` : ''}
          <p><strong>Date & Time:</strong> ${startTimeStr} - ${endTimeStr}</p>
          ${
            options.meetingLink
              ? `<p><strong>Meeting Link:</strong> <a href="${options.meetingLink}">${options.meetingLink}</a></p>`
              : ''
          }
        </div>
        <p>If you need to reschedule or have any questions, please contact your tutor or our support team.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: `Lesson Booking Confirmed - ${options.subject}`,
      htmlContent,
    });
  }

  async sendBookingCancellationEmail(options: {
    email: string;
    firstName: string;
    subject: string;
    tutorName: string;
    startTime: Date;
    reason?: string | null;
  }): Promise<void> {
    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const startTimeStr = dateFormatter.format(options.startTime);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Booking Cancelled</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your lesson booking has been cancelled.</p>
        <div style="background-color: #fff3cd; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Cancelled Lesson:</strong></p>
          <p><strong>Subject:</strong> ${options.subject}</p>
          <p><strong>Tutor:</strong> ${options.tutorName}</p>
          <p><strong>Scheduled Date & Time:</strong> ${startTimeStr}</p>
          ${options.reason ? `<p><strong>Reason:</strong> ${options.reason}</p>` : ''}
        </div>
        <p>If you would like to rebook, please browse available tutors or contact us for assistance.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: `Lesson Cancelled - ${options.subject}`,
      htmlContent,
    });
  }

  async sendBookingRescheduleEmail(options: {
    email: string;
    firstName: string;
    subject: string;
    tutorName: string;
    oldStartTime: Date;
    newStartTime: Date;
    newEndTime: Date;
    meetingLink?: string;
  }): Promise<void> {
    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const oldTimeStr = dateFormatter.format(options.oldStartTime);
    const newStartTimeStr = dateFormatter.format(options.newStartTime);
    const newEndTimeStr = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(options.newEndTime);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Booking Rescheduled ✓</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your lesson has been rescheduled!</p>
        <div style="background-color: #e3f2fd; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Original Time:</strong> ${oldTimeStr}</p>
          <p><strong>New Time:</strong> ${newStartTimeStr} - ${newEndTimeStr}</p>
          <p><strong>Subject:</strong> ${options.subject}</p>
          <p><strong>Tutor:</strong> ${options.tutorName}</p>
          ${
            options.meetingLink
              ? `<p><strong>Meeting Link:</strong> <a href="${options.meetingLink}">${options.meetingLink}</a></p>`
              : ''
          }
        </div>
        <p>Please update your calendar accordingly.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: `Lesson Rescheduled - ${options.subject}`,
      htmlContent,
    });
  }

  async sendPaymentConfirmationEmail(options: {
    email: string;
    firstName: string;
    amount: number;
    currency: string;
    bookingReference: string;
    subject: string;
    tutorName: string;
    receiptUrl?: string;
  }): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Payment Confirmed ✓</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your payment has been successfully processed!</p>
        <div style="background-color: #c8e6c9; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Receipt Details:</strong></p>
          <p><strong>Amount:</strong> ${options.currency} ${options.amount.toFixed(2)}</p>
          <p><strong>Booking Reference:</strong> ${options.bookingReference}</p>
          <p><strong>Lesson:</strong> ${options.subject} with ${options.tutorName}</p>
        </div>
        ${
          options.receiptUrl
            ? `<p><a href="${options.receiptUrl}" style="background-color: #4caf50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">Download Receipt</a></p>`
            : ''
        }
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: 'Payment Confirmation',
      htmlContent,
    });
  }

  async sendAnnouncementEmail(options: {
    email: string;
    firstName: string;
    title: string;
    content: string;
    senderName: string;
  }): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${options.title}</h2>
        <p>Hi ${options.firstName},</p>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p>${options.content}</p>
        </div>
        <p><strong>From:</strong> ${options.senderName}</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: options.title,
      htmlContent,
    });
  }

  async sendHomeworkAssignmentEmail(options: {
    email: string;
    firstName: string;
    title: string;
    description: string;
    dueDate: Date;
    tutorName: string;
  }): Promise<void> {
    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const dueDateStr = dateFormatter.format(options.dueDate);

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Homework Assignment 📝</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your tutor ${options.tutorName} has assigned new homework.</p>
        <div style="background-color: #fff3e0; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Title:</strong> ${options.title}</p>
          <p><strong>Description:</strong> ${options.description}</p>
          <p><strong>Due Date:</strong> ${dueDateStr}</p>
        </div>
        <p>Log in to your account to submit your work.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: `Homework Assignment: ${options.title}`,
      htmlContent,
    });
  }

  async sendHomeworkGradeEmail(options: {
    email: string;
    firstName: string;
    title: string;
    grade: string;
    feedback: string;
    tutorName: string;
  }): Promise<void> {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Homework Graded ✓</h2>
        <p>Hi ${options.firstName},</p>
        <p>Your homework has been graded!</p>
        <div style="background-color: #e8f5e9; padding: 20px; border-radius: 4px; margin: 20px 0;">
          <p><strong>Assignment:</strong> ${options.title}</p>
          <p><strong>Grade:</strong> ${options.grade}</p>
          <p><strong>Feedback:</strong> ${options.feedback}</p>
          <p><strong>From:</strong> ${options.tutorName}</p>
        </div>
        <p>Log in to view more details.</p>
        <p>Best regards,<br>The LessonUK Team</p>
      </div>
    `;

    await this.send({
      email: options.email,
      firstName: options.firstName,
      subject: `Homework Graded: ${options.title}`,
      htmlContent,
    });
  }
}
