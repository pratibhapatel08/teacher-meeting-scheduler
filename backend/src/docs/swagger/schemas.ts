/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: JWT token obtained from login or registration endpoints
 *
 *   schemas:
 *     UserRole:
 *       type: string
 *       enum: [Teacher, Candidate]
 *       example: Teacher
 *
 *     MeetingType:
 *       type: string
 *       enum: [Interview, Review, Orientation, Feedback, Other]
 *       example: Interview
 *
 *     MeetingStatus:
 *       type: string
 *       enum: [Scheduled, InProgress, Completed, Cancelled]
 *       example: Scheduled
 *
 *     AttendanceStatus:
 *       type: string
 *       enum: [Present, Late, LeftEarly, Absent]
 *       example: Present
 *
 *     NotificationType:
 *       type: string
 *       enum:
 *         - MeetingScheduled
 *         - MeetingUpdated
 *         - MeetingReminder
 *         - MeetingCancelled
 *         - AttendanceMarked
 *         - AttendanceSummary
 *         - System
 *       example: MeetingScheduled
 *
 *     User:
 *       type: object
 *       description: Authenticated user profile
 *       properties:
 *         id:
 *           type: string
 *           example: 507f1f77bcf86cd799439011
 *         name:
 *           type: string
 *           example: Jane Teacher
 *         email:
 *           type: string
 *           format: email
 *           example: jane.teacher@school.edu
 *         role:
 *           $ref: '#/components/schemas/UserRole'
 *         profileImage:
 *           type: string
 *           format: uri
 *           nullable: true
 *           example: https://lh3.googleusercontent.com/a/profile-photo
 *         isActive:
 *           type: boolean
 *           example: true
 *         lastLogin:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: 2026-06-25T10:30:00.000Z
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2026-01-15T08:00:00.000Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-06-25T10:30:00.000Z
 *
 *     UserRef:
 *       type: object
 *       description: Populated user reference (subset)
 *       properties:
 *         id:
 *           type: string
 *           example: 507f1f77bcf86cd799439012
 *         name:
 *           type: string
 *           example: John Candidate
 *         email:
 *           type: string
 *           format: email
 *           example: john.candidate@school.edu
 *         role:
 *           $ref: '#/components/schemas/UserRole'
 *
 *     Meeting:
 *       type: object
 *       description: Scheduled meeting with optional Google Meet link
 *       properties:
 *         id:
 *           type: string
 *           example: 507f1f77bcf86cd799439021
 *         title:
 *           type: string
 *           example: Technical Interview - Round 1
 *         description:
 *           type: string
 *           nullable: true
 *           example: First-round technical interview for backend role
 *         meetingType:
 *           $ref: '#/components/schemas/MeetingType'
 *         teacher:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/UserRef'
 *           example: 507f1f77bcf86cd799439011
 *         candidates:
 *           type: array
 *           items:
 *             oneOf:
 *               - type: string
 *               - $ref: '#/components/schemas/UserRef'
 *         startTime:
 *           type: string
 *           format: date-time
 *           example: 2026-07-01T14:00:00.000Z
 *         endTime:
 *           type: string
 *           format: date-time
 *           example: 2026-07-01T15:00:00.000Z
 *         meetLink:
 *           type: string
 *           format: uri
 *           nullable: true
 *           example: https://meet.google.com/abc-defg-hij
 *         status:
 *           $ref: '#/components/schemas/MeetingStatus'
 *         notes:
 *           type: string
 *           nullable: true
 *           example: Bring portfolio samples
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Attendance:
 *       type: object
 *       description: Candidate attendance record for a meeting
 *       properties:
 *         id:
 *           type: string
 *           example: 507f1f77bcf86cd799439031
 *         meeting:
 *           oneOf:
 *             - type: string
 *             - type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 title:
 *                   type: string
 *                 startTime:
 *                   type: string
 *                   format: date-time
 *                 endTime:
 *                   type: string
 *                   format: date-time
 *                 status:
 *                   $ref: '#/components/schemas/MeetingStatus'
 *         candidate:
 *           oneOf:
 *             - type: string
 *             - $ref: '#/components/schemas/UserRef'
 *         joinTime:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: 2026-07-01T14:02:00.000Z
 *         leaveTime:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: 2026-07-01T14:58:00.000Z
 *         duration:
 *           type: number
 *           description: Duration in minutes
 *           example: 56
 *         status:
 *           $ref: '#/components/schemas/AttendanceStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Notification:
 *       type: object
 *       description: In-app notification for a user
 *       properties:
 *         id:
 *           type: string
 *           example: 507f1f77bcf86cd799439041
 *         user:
 *           type: string
 *           example: 507f1f77bcf86cd799439011
 *         title:
 *           type: string
 *           example: Meeting updated
 *         message:
 *           type: string
 *           example: Technical Interview - Round 1 has been updated.
 *         type:
 *           $ref: '#/components/schemas/NotificationType'
 *         isRead:
 *           type: boolean
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Pagination:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 10
 *         total:
 *           type: integer
 *           example: 42
 *         totalPages:
 *           type: integer
 *           example: 5
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Operation completed successfully
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Invalid email or password
 *         stack:
 *           type: string
 *           description: Included in non-production environments only
 *
 *     AuthData:
 *       type: object
 *       properties:
 *         user:
 *           $ref: '#/components/schemas/User'
 *         token:
 *           type: string
 *           description: JWT bearer token
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *
 *     RegisterRequest:
 *       type: object
 *       required: [name, email, password]
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 100
 *           example: Jane Teacher
 *         email:
 *           type: string
 *           format: email
 *           example: jane.teacher@school.edu
 *         password:
 *           type: string
 *           minLength: 8
 *           format: password
 *           example: SecurePass123
 *         profileImage:
 *           type: string
 *           format: uri
 *           example: https://example.com/avatar.jpg
 *
 *     LoginRequest:
 *       type: object
 *       required: [email, password]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: jane.teacher@school.edu
 *         password:
 *           type: string
 *           format: password
 *           example: SecurePass123
 *
 *     CreateMeetingRequest:
 *       type: object
 *       required: [title, meetingType, startTime, endTime]
 *       properties:
 *         title:
 *           type: string
 *           maxLength: 200
 *           example: Technical Interview - Round 1
 *         description:
 *           type: string
 *           maxLength: 2000
 *           example: First-round technical interview
 *         meetingType:
 *           $ref: '#/components/schemas/MeetingType'
 *         candidates:
 *           type: array
 *           items:
 *             type: string
 *           example: ["507f1f77bcf86cd799439012"]
 *         startTime:
 *           type: string
 *           format: date-time
 *           example: 2026-07-01T14:00:00.000Z
 *         endTime:
 *           type: string
 *           format: date-time
 *           example: 2026-07-01T15:00:00.000Z
 *         meetLink:
 *           type: string
 *           format: uri
 *           description: Optional manual link; auto-generated via Google Meet when teacher uses Google OAuth
 *         notes:
 *           type: string
 *           maxLength: 1000
 *
 *     UpdateMeetingRequest:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         meetingType:
 *           $ref: '#/components/schemas/MeetingType'
 *         candidates:
 *           type: array
 *           items:
 *             type: string
 *         startTime:
 *           type: string
 *           format: date-time
 *         endTime:
 *           type: string
 *           format: date-time
 *         meetLink:
 *           type: string
 *           format: uri
 *         status:
 *           $ref: '#/components/schemas/MeetingStatus'
 *         notes:
 *           type: string
 *
 *     AttendanceActionRequest:
 *       type: object
 *       required: [meetingId]
 *       properties:
 *         meetingId:
 *           type: string
 *           example: 507f1f77bcf86cd799439021
 */

export {};
