/**
 * @openapi
 * /attendance/join:
 *   post:
 *     tags: [Attendance]
 *     summary: Join a meeting (candidate)
 *     description: Records a candidate joining an assigned meeting. Only candidates can call this endpoint.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AttendanceActionRequest'
 *           example:
 *             meetingId: 507f1f77bcf86cd799439021
 *     responses:
 *       200:
 *         description: Candidate joined meeting successfully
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
 *                   example: Candidate joined meeting successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     attendance:
 *                       $ref: '#/components/schemas/Attendance'
 *             example:
 *               success: true
 *               message: Candidate joined meeting successfully
 *               data:
 *                 attendance:
 *                   id: 507f1f77bcf86cd799439031
 *                   status: Present
 *                   joinTime: 2026-07-01T14:02:00.000Z
 *       400:
 *         description: Invalid meeting or not assigned
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Candidate role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Already joined
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /attendance/leave:
 *   post:
 *     tags: [Attendance]
 *     summary: Leave a meeting (candidate)
 *     description: Records a candidate leaving a meeting and calculates duration. Only candidates can call this endpoint.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AttendanceActionRequest'
 *           example:
 *             meetingId: 507f1f77bcf86cd799439021
 *     responses:
 *       200:
 *         description: Candidate left meeting successfully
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
 *                   example: Candidate left meeting successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     attendance:
 *                       $ref: '#/components/schemas/Attendance'
 *             example:
 *               success: true
 *               message: Candidate left meeting successfully
 *               data:
 *                 attendance:
 *                   id: 507f1f77bcf86cd799439031
 *                   status: Present
 *                   duration: 56
 *                   leaveTime: 2026-07-01T14:58:00.000Z
 *       400:
 *         description: Not joined or already left
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Candidate role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Already left
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /attendance:
 *   get:
 *     tags: [Attendance]
 *     summary: List attendance records
 *     description: Returns a paginated list of attendance records for the teacher's meetings.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by candidate name or email
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AttendanceStatus'
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       200:
 *         description: Paginated attendance records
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
 *                     records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Attendance'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Teacher role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /attendance/summary:
 *   get:
 *     tags: [Attendance]
 *     summary: Get attendance summary
 *     description: Returns aggregated attendance statistics for the teacher's meetings.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Attendance summary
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
 *                     summary:
 *                       type: object
 *                       properties:
 *                         present:
 *                           type: integer
 *                           example: 24
 *                         late:
 *                           type: integer
 *                           example: 3
 *                         leftEarly:
 *                           type: integer
 *                           example: 2
 *                         absent:
 *                           type: integer
 *                           example: 5
 *                         averageDuration:
 *                           type: number
 *                           example: 48
 *                         total:
 *                           type: integer
 *                           example: 34
 *             example:
 *               success: true
 *               data:
 *                 summary:
 *                   present: 24
 *                   late: 3
 *                   leftEarly: 2
 *                   absent: 5
 *                   averageDuration: 48
 *                   total: 34
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Teacher role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /attendance/meeting/{meetingId}:
 *   get:
 *     tags: [Attendance]
 *     summary: Get attendance by meeting
 *     description: Returns all attendance records for a specific meeting owned by the teacher.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: meetingId
 *         required: true
 *         schema:
 *           type: string
 *         example: 507f1f77bcf86cd799439021
 *     responses:
 *       200:
 *         description: Meeting attendance records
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
 *                     records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Attendance'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Teacher role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Meeting not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

export {};
