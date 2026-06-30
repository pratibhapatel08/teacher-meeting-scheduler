import { google } from "googleapis";
import { Types } from "mongoose";
import { env } from "../config/env";
import { IMeetingDocument } from "../models/Meeting";
import { User } from "../models/User";
import { UserRole } from "../types/enums";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";
import { AuthResult, buildAuthResult } from "./auth.service";

const GOOGLE_SCOPES = [
  "openid",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/calendar.events",
];

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  profileImage?: string;
}

export interface CalendarEventResult {
  eventId: string;
  meetLink?: string;
}

const requireGoogleConfig = () => {
  if (!env.google) {
    throw new AppError(
      "Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.",
      503
    );
  }

  return env.google;
};

const createOAuth2Client = () => {
  const config = requireGoogleConfig();

  return new google.auth.OAuth2(
    config.clientId,
    config.clientSecret,
    config.redirectUri
  );
};

export const isGoogleConfigured = (): boolean => env.google !== null;

export const getGoogleAuthUrl = (): string => {
  const oauth2Client = createOAuth2Client();

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_SCOPES,
    include_granted_scopes: true,
  });
};

const fetchGoogleProfile = async (
  oauth2Client: InstanceType<typeof google.auth.OAuth2>
): Promise<GoogleProfile> => {
  const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
  const { data } = await oauth2.userinfo.get();

  if (!data.id || !data.email) {
    throw new AppError("Unable to retrieve Google profile information", 400);
  }

  return {
    googleId: data.id,
    email: data.email.toLowerCase(),
    name: data.name?.trim() || data.email.split("@")[0],
    profileImage: data.picture ?? undefined,
  };
};

export const handleGoogleCallback = async (code: string): Promise<AuthResult> => {
  if (!code?.trim()) {
    throw new AppError("Authorization code is required", 400);
  }

  const oauth2Client = createOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code.trim());

  if (!tokens.access_token) {
    throw new AppError("Failed to obtain Google access token", 400);
  }

  oauth2Client.setCredentials(tokens);
  const profile = await fetchGoogleProfile(oauth2Client);

  let user = await User.findOne({ googleId: profile.googleId });

  if (!user) {
    user = await User.findOne({ email: profile.email });

    if (user) {
      user.googleId = profile.googleId;
      user.name = profile.name;
      user.profileImage = profile.profileImage ?? user.profileImage;
    } else {
      user = new User({
        name: profile.name,
        email: profile.email,
        googleId: profile.googleId,
        role: UserRole.Teacher,
        profileImage: profile.profileImage,
        isActive: true,
      });
    }
  } else {
    user.name = profile.name;
    user.profileImage = profile.profileImage ?? user.profileImage;
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  if (tokens.refresh_token) {
    user.googleRefreshToken = tokens.refresh_token;
  } else if (!user.googleRefreshToken) {
    logger.warn("Google OAuth completed without refresh token", {
      email: profile.email,
    });
  }

  user.lastLogin = new Date();
  await user.save();

  return buildAuthResult(user);
};

const getTeacherOAuthClient = async (
  teacherId: string
): Promise<InstanceType<typeof google.auth.OAuth2> | null> => {
  if (!isGoogleConfigured()) {
    return null;
  }

  const teacher = await User.findById(teacherId).select("+googleRefreshToken");

  if (!teacher?.googleRefreshToken) {
    return null;
  }

  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials({ refresh_token: teacher.googleRefreshToken });

  try {
    const { credentials } = await oauth2Client.refreshAccessToken();
    oauth2Client.setCredentials(credentials);
    return oauth2Client;
  } catch (error) {
    logger.error("Failed to refresh Google access token", {
      teacherId,
      error: error instanceof Error ? error.message : "unknown",
    });
    return null;
  }
};

const extractMeetLink = (
  event: {
    hangoutLink?: string | null;
    conferenceData?: {
      entryPoints?: Array<{ entryPointType?: string | null; uri?: string | null }>;
    } | null;
  } | null
): string | undefined => {
  if (!event) return undefined;

  if (event.hangoutLink) {
    return event.hangoutLink;
  }

  const videoEntry = event.conferenceData?.entryPoints?.find(
    (entry) => entry.entryPointType === "video" && entry.uri
  );

  return videoEntry?.uri ?? undefined;
};

const buildCalendarEventBody = (
  meeting: IMeetingDocument,
  attendeeEmails: string[],
  includeConference: boolean
) => {
  const body: {
    summary: string;
    description?: string;
    start: { dateTime: string; timeZone: string };
    end: { dateTime: string; timeZone: string };
    attendees: Array<{ email: string }>;
    conferenceData?: {
      createRequest: {
        requestId: string;
        conferenceSolutionKey: { type: string };
      };
    };
  } = {
    summary: meeting.title,
    description: meeting.description,
    start: {
      dateTime: meeting.startTime.toISOString(),
      timeZone: "UTC",
    },
    end: {
      dateTime: meeting.endTime.toISOString(),
      timeZone: "UTC",
    },
    attendees: attendeeEmails.map((email) => ({ email })),
  };

  if (includeConference) {
    body.conferenceData = {
      createRequest: {
        requestId: `${meeting._id.toString()}-${Date.now()}`,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
  }

  return body;
};

export const createGoogleCalendarEvent = async (
  teacherId: string,
  meeting: IMeetingDocument,
  attendeeEmails: string[] = []
): Promise<CalendarEventResult | null> => {
  const oauth2Client = await getTeacherOAuthClient(teacherId);

  if (!oauth2Client) {
    return null;
  }

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const response = await calendar.events.insert({
    calendarId: "primary",
    conferenceDataVersion: 1,
    sendUpdates: attendeeEmails.length > 0 ? "all" : "none",
    requestBody: buildCalendarEventBody(meeting, attendeeEmails, true),
  });

  const eventId = response.data.id;

  if (!eventId) {
    throw new AppError("Failed to create Google Calendar event", 502);
  }

  return {
    eventId,
    meetLink: extractMeetLink(response.data),
  };
};

export const updateGoogleCalendarEvent = async (
  teacherId: string,
  meeting: IMeetingDocument,
  attendeeEmails: string[] = []
): Promise<CalendarEventResult | null> => {
  if (!meeting.googleCalendarEventId) {
    return createGoogleCalendarEvent(teacherId, meeting, attendeeEmails);
  }

  const oauth2Client = await getTeacherOAuthClient(teacherId);

  if (!oauth2Client) {
    return null;
  }

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const response = await calendar.events.patch({
    calendarId: "primary",
    eventId: meeting.googleCalendarEventId,
    sendUpdates: attendeeEmails.length > 0 ? "all" : "none",
    requestBody: buildCalendarEventBody(meeting, attendeeEmails, false),
  });

  return {
    eventId: meeting.googleCalendarEventId,
    meetLink: extractMeetLink(response.data) ?? meeting.meetLink,
  };
};

export const deleteGoogleCalendarEvent = async (
  teacherId: string,
  eventId: string
): Promise<void> => {
  const oauth2Client = await getTeacherOAuthClient(teacherId);

  if (!oauth2Client) {
    return;
  }

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  try {
    await calendar.events.delete({
      calendarId: "primary",
      eventId,
      sendUpdates: "all",
    });
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof (error as { code: unknown }).code === "number"
        ? (error as { code: number }).code
        : undefined;

    if (status === 404 || status === 410) {
      logger.warn("Google Calendar event already removed", { eventId });
      return;
    }

    throw error;
  }
};

export const getGoogleCallbackRedirectUrl = (
  token?: string,
  error?: string
): string => {
  const config = requireGoogleConfig();
  const base = `${config.frontendUrl}/auth/google/callback`;

  if (error) {
    return `${base}?error=${encodeURIComponent(error)}`;
  }

  if (!token) {
    return `${base}?error=${encodeURIComponent("Missing authentication token")}`;
  }

  return `${base}?token=${encodeURIComponent(token)}`;
};

export const resolveCandidateEmails = async (
  candidateIds: Types.ObjectId[]
): Promise<string[]> => {
  if (!candidateIds.length) {
    return [];
  }

  const candidates = await User.find({ _id: { $in: candidateIds } }).select(
    "email"
  );

  return candidates.map((candidate) => candidate.email);
};
