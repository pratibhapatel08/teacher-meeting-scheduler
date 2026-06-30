/**
 * @openapi
 * /reports/dashboard:
 *   get:
 *     tags: [Reports]
 *     summary: Get dashboard analytics
 *     description: Returns high-level KPIs including total meetings, candidates, attendance percentage, and status breakdown.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard report data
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
 *                     totalMeetings:
 *                       type: integer
 *                       example: 42
 *                     totalCandidates:
 *                       type: integer
 *                       example: 18
 *                     attendancePercentage:
 *                       type: integer
 *                       example: 87
 *                     noShowPercentage:
 *                       type: integer
 *                       example: 13
 *                     averageMeetingDuration:
 *                       type: integer
 *                       example: 45
 *                     stats:
 *                       type: object
 *                       properties:
 *                         present:
 *                           type: integer
 *                         late:
 *                           type: integer
 *                         absent:
 *                           type: integer
 *             example:
 *               success: true
 *               data:
 *                 totalMeetings: 42
 *                 totalCandidates: 18
 *                 attendancePercentage: 87
 *                 noShowPercentage: 13
 *                 averageMeetingDuration: 45
 *                 stats:
 *                   present: 30
 *                   late: 4
 *                   absent: 8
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
 * /reports/meetings:
 *   get:
 *     tags: [Reports]
 *     summary: Get meetings analytics report
 *     description: Returns meeting status distribution, monthly meeting counts, and 7-day attendance trend.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Meetings report data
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
 *                     meetingStatus:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           value:
 *                             type: integer
 *                     monthlyMeetings:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                           meetings:
 *                             type: integer
 *                     attendanceTrend:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                           attendance:
 *                             type: integer
 *             example:
 *               success: true
 *               data:
 *                 meetingStatus:
 *                   - name: Scheduled
 *                     value: 12
 *                   - name: Completed
 *                     value: 25
 *                   - name: Cancelled
 *                     value: 5
 *                 monthlyMeetings:
 *                   - month: Jan
 *                     meetings: 8
 *                 attendanceTrend:
 *                   - date: Jun 19
 *                     attendance: 85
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
 * /reports/attendance:
 *   get:
 *     tags: [Reports]
 *     summary: Get attendance report
 *     description: Returns a paginated attendance report with candidate and meeting details.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AttendanceStatus'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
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
 *     responses:
 *       200:
 *         description: Attendance report rows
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
 *                     rows:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           meetingName:
 *                             type: string
 *                           candidateName:
 *                             type: string
 *                           candidateEmail:
 *                             type: string
 *                           joinTime:
 *                             type: string
 *                             format: date-time
 *                           leaveTime:
 *                             type: string
 *                             format: date-time
 *                           duration:
 *                             type: number
 *                           status:
 *                             $ref: '#/components/schemas/AttendanceStatus'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 *             example:
 *               success: true
 *               data:
 *                 rows:
 *                   - id: 507f1f77bcf86cd799439031
 *                     meetingName: Technical Interview - Round 1
 *                     candidateName: John Candidate
 *                     candidateEmail: john.candidate@school.edu
 *                     duration: 56
 *                     status: Present
 *                 pagination:
 *                   page: 1
 *                   limit: 10
 *                   total: 1
 *                   totalPages: 1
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
 * /reports/export/pdf:
 *   get:
 *     tags: [Reports]
 *     summary: Export attendance report as PDF
 *     description: Downloads a PDF file containing attendance records for the teacher's meetings.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AttendanceStatus'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: PDF file download
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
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
 * /reports/export/excel:
 *   get:
 *     tags: [Reports]
 *     summary: Export attendance report as Excel
 *     description: Downloads an XLSX spreadsheet containing attendance records for the teacher's meetings.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AttendanceStatus'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Excel file download
 *         content:
 *           application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
 *             schema:
 *               type: string
 *               format: binary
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
 */

export {};
