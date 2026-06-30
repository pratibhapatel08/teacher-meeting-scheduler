import { Schema, model, Document, Types } from "mongoose";
import { AttendanceStatus } from "../types/enums";

export interface IAttendance {
  meeting: Types.ObjectId;
  candidate: Types.ObjectId;
  joinTime?: Date;
  leaveTime?: Date;
  duration: number;
  status: AttendanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAttendanceDocument extends IAttendance, Document {
  _id: Types.ObjectId;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    meeting: {
      type: Schema.Types.ObjectId,
      ref: "Meeting",
      required: [true, "Meeting reference is required"],
    },
    candidate: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Candidate reference is required"],
    },
    joinTime: {
      type: Date,
    },
    leaveTime: {
      type: Date,
      validate: {
        validator(this: IAttendance, value: Date) {
          return !value || !this.joinTime || value >= this.joinTime;
        },
        message: "Leave time must be on or after join time",
      },
    },
    duration: {
      type: Number,
      default: 0,
      min: [0, "Duration cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: Object.values(AttendanceStatus),
        message: "{VALUE} is not a valid attendance status",
      },
      required: [true, "Attendance status is required"],
      default: AttendanceStatus.Absent,
    },
  },
  { timestamps: true }
);

attendanceSchema.index({ meeting: 1, candidate: 1 }, { unique: true });
attendanceSchema.index({ meeting: 1 });
attendanceSchema.index({ candidate: 1 });
attendanceSchema.index({ status: 1 });
attendanceSchema.index({ meeting: 1, status: 1 });

export const Attendance = model<IAttendance>("Attendance", attendanceSchema);
