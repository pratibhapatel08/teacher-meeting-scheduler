/**
 * @openapi
 * /auth/register/teacher:
 *   post:
 *     tags: [Authentication]
 *     summary: Register a new teacher
 *     description: Creates a teacher account with email and password. Returns a JWT for immediate authentication.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             name: Jane Teacher
 *             email: jane.teacher@school.edu
 *             password: SecurePass123
 *     responses:
 *       201:
 *         description: Teacher registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Teacher registered successfully
 *                 data:
 *                   $ref: '#/components/schemas/AuthData'
 *             example:
 *               success: true
 *               message: Teacher registered successfully
 *               data:
 *                 user:
 *                   id: 507f1f77bcf86cd799439011
 *                   name: Jane Teacher
 *                   email: jane.teacher@school.edu
 *                   role: Teacher
 *                   isActive: true
 *                 token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /auth/register/candidate:
 *   post:
 *     tags: [Authentication, Candidates]
 *     summary: Register a new candidate
 *     description: Creates a candidate account with email and password. Returns a JWT for immediate authentication.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             name: John Candidate
 *             email: john.candidate@school.edu
 *             password: SecurePass123
 *     responses:
 *       201:
 *         description: Candidate registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Candidate registered successfully
 *                 data:
 *                   $ref: '#/components/schemas/AuthData'
 *             example:
 *               success: true
 *               message: Candidate registered successfully
 *               data:
 *                 user:
 *                   id: 507f1f77bcf86cd799439012
 *                   name: John Candidate
 *                   email: john.candidate@school.edu
 *                   role: Candidate
 *                   isActive: true
 *                 token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /auth/login:
 *   post:
 *     tags: [Authentication]
 *     summary: Login with email and password
 *     description: Authenticates a user and returns a JWT bearer token. Google-only users without a password must use Google OAuth.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: jane.teacher@school.edu
 *             password: SecurePass123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 data:
 *                   $ref: '#/components/schemas/AuthData'
 *             example:
 *               success: true
 *               message: Login successful
 *               data:
 *                 user:
 *                   id: 507f1f77bcf86cd799439011
 *                   name: Jane Teacher
 *                   email: jane.teacher@school.edu
 *                   role: Teacher
 *                   isActive: true
 *                 token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Invalid email or password
 *       403:
 *         description: Account deactivated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /auth/google:
 *   get:
 *     tags: [Authentication]
 *     summary: Initiate Google OAuth sign-in
 *     description: Redirects the browser to Google's OAuth consent screen. Requires Google credentials configured on the server. On success, Google redirects to the callback endpoint.
 *     security: []
 *     responses:
 *       302:
 *         description: Redirect to Google OAuth consent screen
 *       503:
 *         description: Google OAuth not configured
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.
 *
 * /auth/google/callback:
 *   get:
 *     tags: [Authentication]
 *     summary: Google OAuth callback
 *     description: Handles the OAuth authorization code from Google, creates or links the user, issues a JWT, and redirects to the frontend callback page with the token.
 *     security: []
 *     parameters:
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *         description: Authorization code from Google
 *       - in: query
 *         name: error
 *         schema:
 *           type: string
 *         description: OAuth error code if user denied consent
 *     responses:
 *       302:
 *         description: Redirect to frontend with token or error query parameter
 *
 * /auth/me:
 *   get:
 *     tags: [Authentication]
 *     summary: Get current user profile
 *     description: Returns the authenticated user's profile from the JWT token.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *             example:
 *               success: true
 *               data:
 *                 user:
 *                   id: 507f1f77bcf86cd799439011
 *                   name: Jane Teacher
 *                   email: jane.teacher@school.edu
 *                   role: Teacher
 *                   isActive: true
 *       401:
 *         description: Missing or invalid token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Account deactivated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /auth/logout:
 *   post:
 *     tags: [Authentication]
 *     summary: Logout current session
 *     description: Stateless logout endpoint. Client should discard the JWT token locally.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               success: true
 *               message: Logged out successfully
 *       401:
 *         description: Missing or invalid token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

export {};
