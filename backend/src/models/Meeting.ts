import { Schema, model, Document, Types } from "mongoose";
import { MeetingStatus, MeetingType } from "../types/enums";

export interface IMeeting {
  title: string;
  description?: string;
  meetingType: MeetingType;
  teacher: Types.ObjectId;
  candidates: Types.ObjectId[];
  startTime: Date;
  endTime: Date;
  meetLink?: string;
  googleCalendarEventId?: string;
  status: MeetingStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMeetingDocument extends IMeeting, Document {
  _id: Types.ObjectId;
}

const meetingSchema = new Schema<IMeeting>(
  {
    title: {
      type: String,
      required: [true, "Meeting title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    meetingType: {
      type: String,
      enum: {
        values: Object.values(MeetingType),
        message: "{VALUE} is not a valid meeting type",
      },
      required: [true, "Meeting type is required"],
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Teacher is required"],
    },
    candidates: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    startTime: {
      type: Date,
      required: [true, "Start time is required"],
    },
    endTime: {
      type: Date,
      required: [true, "End time is required"],
      validate: {
        validator(this: IMeeting, value: Date) {
          return !this.startTime || value > this.startTime;
        },
        message: "End time must be after start time",
      },
    },
    meetLink: {
      type: String,
      trim: true,
      validate: {
        validator(value: string) {
          return !value || /^https?:\/\/.+/.test(value);
        },
        message: "Meet link must be a valid URL",
      },
    },
    googleCalendarEventId: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(MeetingStatus),
        message: "{VALUE} is not a valid meeting status",
      },
      default: MeetingStatus.Scheduled,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
  },
  { timestamps: true }
);

meetingSchema.index({ teacher: 1, startTime: 1 });
meetingSchema.index({ status: 1 });
meetingSchema.index({ startTime: 1, endTime: 1 });
meetingSchema.index({ candidates: 1 });
meetingSchema.index({ teacher: 1, status: 1, startTime: 1 });

export const Meeting = model<IMeeting>("Meeting", meetingSchema);
