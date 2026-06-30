/**
 * @openapi
 * /attendance/candidate/{candidateId}:
 *   get:
 *     tags: [Candidates]
 *     summary: Get attendance records for a candidate
 *     description: |
 *       Returns attendance history for a candidate. Teachers see records for candidates assigned to their meetings.
 *       Candidates can only access their own records.
 *
 *       **Related:** Candidate registration is available at `POST /auth/register/candidate`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: candidateId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ObjectId of the candidate
 *         example: 507f1f77bcf86cd799439012
 *     responses:
 *       200:
 *         description: Candidate attendance records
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
 *             example:
 *               success: true
 *               data:
 *                 records:
 *                   - id: 507f1f77bcf86cd799439031
 *                     status: Present
 *                     duration: 56
 *                     joinTime: 2026-07-01T14:02:00.000Z
 *                     leaveTime: 2026-07-01T14:58:00.000Z
 *       400:
 *         description: Invalid candidate ID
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
 *         description: Candidates may only access their own attendance
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

export {};
