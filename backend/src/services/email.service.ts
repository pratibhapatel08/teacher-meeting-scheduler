import nodemailer from "nodemailer";
import { logger } from "../utils/logger";

type Recipient = { email: string; name?: string };

type MeetingEmailPayload = {
  recipient: Recipient;
  meetingTitle: string;
  meetingDateTime: string;
  teacherName?: string;
  meetLink?: string;
};

type AttendanceSummaryPayload = {
  recipient: Recipient;
  meetingTitle: string;
  attendanceStatus: string;
  durationMinutes: number;
};

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const mailFrom = process.env.MAIL_FROM || "Teacher Meeting Scheduler <no-reply@example.com>";

const canSendEmails = Boolean(smtpHost && smtpUser && smtpPass);

const transporter = canSendEmails
  ? nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    })
  : null;

const buildShellTemplate = (title: string, body: string) => `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;padding:24px;background:#f8fafc;">
    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;">
      <h2 style="margin:0 0 12px;color:#0f172a;">${title}</h2>
      <div style="color:#334155;font-size:14px;line-height:1.6;">${body}</div>
      <p style="margin-top:20px;color:#64748b;font-size:12px;">Teacher Meeting Scheduler</p>
    </div>
  </div>
`;

const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  if (!transporter) {
    logger.info("SMTP not configured. Skipping email send.", { to, subject });
    return;
  }

  await transporter.sendMail({
    from: mailFrom,
    to,
    subject,
    html,
  });
};

export const sendMeetingInvitationEmail = async (
  payload: MeetingEmailPayload
): Promise<void> => {
  const body = `
    <p>Hello ${payload.recipient.name ?? "there"},</p>
    <p>You have been invited to <strong>${payload.meetingTitle}</strong>.</p>
    <p><strong>Date & Time:</strong> ${payload.meetingDateTime}</p>
    ${payload.teacherName ? `<p><strong>Teacher:</strong> ${payload.teacherName}</p>` : ""}
    ${payload.meetLink ? `<p><strong>Meeting Link:</strong> <a href="${payload.meetLink}">${payload.meetLink}</a></p>` : ""}
  `;

  await sendEmail(
    payload.recipient.email,
    `Meeting Invitation: ${payload.meetingTitle}`,
    buildShellTemplate("Meeting Invitation", body)
  );
};

export const sendMeetingUpdatedEmail = async (
  payload: MeetingEmailPayload
): Promise<void> => {
  const body = `
    <p>Hello ${payload.recipient.name ?? "there"},</p>
    <p>Your meeting <strong>${payload.meetingTitle}</strong> has been updated.</p>
    <p><strong>Updated Date & Time:</strong> ${payload.meetingDateTime}</p>
    ${payload.meetLink ? `<p><strong>Meeting Link:</strong> <a href="${payload.meetLink}">${payload.meetLink}</a></p>` : ""}
  `;

  await sendEmail(
    payload.recipient.email,
    `Meeting Updated: ${payload.meetingTitle}`,
    buildShellTemplate("Meeting Updated", body)
  );
};

export const sendMeetingCancelledEmail = async (
  payload: MeetingEmailPayload
): Promise<void> => {
  const body = `
    <p>Hello ${payload.recipient.name ?? "there"},</p>
    <p>Your meeting <strong>${payload.meetingTitle}</strong> has been cancelled.</p>
    <p><strong>Original Date & Time:</strong> ${payload.meetingDateTime}</p>
  `;

  await sendEmail(
    payload.recipient.email,
    `Meeting Cancelled: ${payload.meetingTitle}`,
    buildShellTemplate("Meeting Cancelled", body)
  );
};

export const sendAttendanceSummaryEmail = async (
  payload: AttendanceSummaryPayload
): Promise<void> => {
  const body = `
    <p>Hello ${payload.recipient.name ?? "there"},</p>
    <p>Attendance has been marked for <strong>${payload.meetingTitle}</strong>.</p>
    <p><strong>Status:</strong> ${payload.attendanceStatus}</p>
    <p><strong>Duration:</strong> ${payload.durationMinutes} minutes</p>
  `;

  await sendEmail(
    payload.recipient.email,
    `Attendance Summary: ${payload.meetingTitle}`,
    buildShellTemplate("Attendance Summary", body)
  );
};

