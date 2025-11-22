# LessonUK Tutoring Platform - Express.js REST API

A production-ready REST API for the LessonUK tutoring platform built with Node.js, Express, TypeScript, PostgreSQL, and Prisma ORM.

## Features

✅ **Authentication & Authorization**
- Local authentication with email/password (bcrypt)
- JWT-based access and refresh tokens
- Third-party OAuth (Google, Apple, Microsoft)
- Role-based access control (ADMIN, PARENT, TUTOR, STUDENT)

✅ **Core Functionality**
- User management (profiles, roles)
- Parent & student profiles with relationships
- Tutor management with verification, subjects, and availability slots
- Booking system (1:1 and group lessons) with auto-user creation
- Lesson management and materials
- Homework assignments and submissions with grading
- Messaging with conversations
- Announcements (tutor-specific and admin global)
- Notifications with event tracking
- Stripe payment integration with webhooks
- Tutor payouts via Stripe Connect

✅ **Email Workflows**
- Account creation & welcome emails
- Password reset & confirmation
- Booking lifecycle (confirmation, cancellation, rescheduling)
- Homework assignment & grading notifications
- Payment confirmations
- Announcement emails

✅ **Production Ready**
- Security headers (helmet)
- CORS configuration
- Rate limiting
- Request validation (Zod)
- Comprehensive error handling
- API documentation (Swagger/OpenAPI)
- Database migrations (Prisma)

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js 5.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 14+
- **ORM**: Prisma 5.x
- **Authentication**: JWT, Passport.js
- **Email**: Nodemailer (SMTP, SendGrid, Resend)
- **Payment**: Stripe
- **Validation**: Zod
- **Security**: bcryptjs, helmet, express-rate-limit
- **Documentation**: Swagger UI

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+ database
- Environment variables configured

## Installation

### 1. Clone and Setup

```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration
```

### 2. Configure Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Required
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/lessonuk_db
JWT_ACCESS_SECRET=your-very-long-secret-key-minimum-32-characters
JWT_REFRESH_SECRET=your-very-long-refresh-secret-minimum-32-characters

# Email (choose at least one provider)
EMAIL_FROM=noreply@lessonuk.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password

# OAuth (optional, but recommended)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Stripe (optional)
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...

# CORS & Frontend
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) Seed database
npx prisma db seed
```

### 4. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`
- API Docs: `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/health`

## API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication

Most endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Example Endpoints

#### Authentication
```
POST   /auth/register              # Register new user
POST   /auth/login                 # Login with email/password
POST   /auth/refresh-token         # Refresh access token
POST   /auth/forgot-password        # Request password reset
POST   /auth/reset-password        # Reset password with token
GET    /auth/me                    # Get current user
```

#### Users
```
GET    /users/me                   # Get current user profile
PATCH  /users/me                   # Update profile
GET    /users?role=PARENT          # List users (admin only)
GET    /users/:id                  # Get specific user (admin only)
PATCH  /users/:id/roles            # Assign roles (admin only)
```

#### Parents
```
GET    /parents/me                 # Get parent profile
PATCH  /parents/me                 # Update parent profile
POST   /parents/students           # Create student
GET    /parents/students           # List students
GET    /parents/students/:id       # Get specific student
PATCH  /parents/students/:id       # Update student
```

#### Tutors
```
GET    /tutors                     # List approved tutors
GET    /tutors/me                  # Get tutor profile (tutor only)
PATCH  /tutors/me                  # Update profile (tutor only)
POST   /tutors/me/subjects         # Add subject (tutor only)
POST   /tutors/me/availability     # Add availability slot
GET    /tutors/me/availability     # Get availability (tutor only)
```

#### Bookings
```
POST   /bookings                   # Create booking
GET    /bookings                   # List bookings (role-filtered)
GET    /bookings/:id               # Get booking details
PATCH  /bookings/:id               # Update booking (reschedule)
DELETE /bookings/:id               # Cancel booking
```

#### Lessons & Materials
```
GET    /lessons                    # List lessons
GET    /lessons/:id                # Get lesson details
POST   /materials                  # Upload material
```

#### Homework
```
GET    /homework                   # List homework
POST   /homework                   # Assign homework (tutor only)
POST   /submissions                # Submit homework
PATCH  /submissions/:id            # Grade submission (tutor only)
```

#### Messaging
```
GET    /conversations              # List conversations
POST   /conversations              # Create conversation
GET    /conversations/:id/messages # List messages
POST   /messages                   # Send message
```

#### Announcements
```
GET    /announcements              # List relevant announcements
POST   /announcements              # Create announcement (tutor)
POST   /admin/announcements        # Create global announcement (admin)
```

#### Notifications
```
GET    /notifications              # List notifications
PATCH  /notifications/:id/read     # Mark as read
PATCH  /notifications/read-all     # Mark all as read
```

#### Payments
```
POST   /payments/create-checkout-session  # Create Stripe session
POST   /payments/webhook                  # Stripe webhook handler
GET    /payments/history                  # Payment history
```

#### Admin
```
GET    /admin/tutors               # List tutors for verification
PATCH  /admin/tutors/:id/verify    # Verify tutor
POST   /admin/announcements        # Create global announcement
POST   /admin/payouts              # Create tutor payouts
GET    /admin/stats                # Dashboard statistics
```

### Response Format

All responses follow a consistent JSON structure:

**Success Response:**
```json
{
  "success": true,
  "data": { /* response data */ },
  "pagination": { /* if applicable */ }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "message": "Error message",
    "errors": [ /* validation errors if applicable */ ]
  }
}
```

## Project Structure

```
src/
├── config/           # Configuration files
│   ├── default.ts    # Default config
│   ├── env.ts        # Environment setup
│   ├── production.ts # Production config
│   └── validate.ts   # Env validation
├── middleware/       # Express middleware
│   ├── authenticateJWT.ts
│   └── authorizeRoles.ts
├── modules/          # Feature modules
│   ├── auth/         # Authentication
│   ├── users/        # User management
│   ├── parents/      # Parent profiles
│   ├── students/     # Student profiles
│   ├── tutors/       # Tutor profiles
│   ├── bookings/     # Bookings
│   ├── lessons/      # Lessons
│   ├── materials/    # Materials
│   ├── homework/     # Homework
│   ├── submissions/  # Submissions
│   ├── messages/     # Messaging
│   ├── announcements/ # Announcements
│   ├── notifications/ # Notifications
│   ├── payments/     # Payments
│   └── admin/        # Admin endpoints
├── services/         # Business logic services
│   └── email.service.ts  # Email sending
├── utils/            # Utility functions
│   ├── error-handler.ts
│   ├── jwt.ts
│   ├── password.ts
│   ├── prisma.ts
│   └── swagger-docs.ts
├── app.ts            # Express app setup
└── server.ts         # Server entry point

prisma/
├── schema.prisma     # Database schema
└── migrations/       # Database migrations
```

## Database Schema

The Prisma schema includes models for:

- **Users**: Core user entity with OAuth support
- **Roles**: ADMIN, PARENT, TUTOR, STUDENT
- **Parent/Student/Tutor**: Role-specific profiles
- **Bookings**: 1:1 and group lesson bookings
- **Lessons**: From bookings, with materials
- **Homework**: Assignments with submissions and grading
- **Conversations/Messages**: Messaging system
- **Announcements**: Tutor and global announcements
- **Notifications**: Event notifications
- **Payments**: Stripe integration with payment history
- **Payouts**: Tutor payouts via Stripe Connect

## Development

### Build
```bash
npm run build
```

### Start
```bash
npm start          # Production
npm run dev        # Development with auto-reload
```

### Database
```bash
npx prisma studio         # Open Prisma Studio
npx prisma migrate dev    # Create migration
npx prisma generate       # Generate Prisma client
```

## Security Considerations

- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ JWTs with RS256/HS256 signing
- ✅ Role-based access control on all protected endpoints
- ✅ Rate limiting on auth and payment endpoints
- ✅ CORS configured for frontend origins
- ✅ Security headers with helmet
- ✅ Request validation with Zod
- ✅ SQL injection protection via Prisma ORM
- ✅ No sensitive data in logs (production)

### Important: Update These Before Production

1. Change JWT_ACCESS_SECRET and JWT_REFRESH_SECRET to strong random values
2. Configure proper email provider (SMTP/SendGrid/Resend)
3. Set up OAuth credentials (Google, Apple, Microsoft)
4. Configure Stripe with production keys and webhook secrets
5. Set FRONTEND_URL and CORS_ORIGINS correctly
6. Enable HTTPS at load balancer/reverse proxy level
7. Use strong database passwords
8. Set NODE_ENV=production
9. Configure database backups
10. Set up monitoring and logging

## Email Configuration

### SMTP (Gmail, Office 365, etc.)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
```

### SendGrid
```env
SENDGRID_API_KEY=SG.your-api-key
```

### Resend
```env
RESEND_API_KEY=re_your-api-key
```

## Deployment

### Environment Variables
Set all required environment variables on your hosting platform.

### Database
Initialize Prisma migrations on your production database:
```bash
npx prisma migrate deploy
```

### Build & Start
```bash
npm run build
npm start
```

### Recommended Hosting
- Node.js runtime: Render, Heroku, Railway, AWS EC2/App Runner
- Database: Neon, Supabase (PostgreSQL), AWS RDS
- Email: SendGrid, Resend, AWS SES
- File storage: AWS S3, Supabase Storage
- Payments: Stripe (Live mode)

## Error Handling

All endpoints implement consistent error handling with appropriate HTTP status codes:

- **400**: Bad Request (validation error)
- **401**: Unauthorized (missing/invalid token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **409**: Conflict (duplicate email, double-booking, etc.)
- **500**: Internal Server Error

## TODO / Future Enhancements

- [ ] Implement full lesson, homework, messaging modules
- [ ] Add file upload to S3/Supabase
- [ ] Real-time features with WebSocket (Socket.io)
- [ ] Search functionality with Elasticsearch
- [ ] Analytics and reporting
- [ ] Automated invoice generation
- [ ] Calendar export (iCal)
- [ ] SMS notifications
- [ ] Push notifications
- [ ] Performance monitoring (APM)
- [ ] Load testing & optimization

## Support

For issues, questions, or suggestions, please contact support@lessonuk.com or open an issue in the repository.

## License

Proprietary - LessonUK Platform
