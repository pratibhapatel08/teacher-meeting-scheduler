import { Schema, model, Document, Types } from "mongoose";
import { AuditAction, AuditEntity } from "../types/enums";

export interface IAuditLog {
  user: Types.ObjectId;
  action: AuditAction;
  entity: AuditEntity;
  entityId: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAuditLogDocument extends IAuditLog, Document {
  _id: Types.ObjectId;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    action: {
      type: String,
      enum: {
        values: Object.values(AuditAction),
        message: "{VALUE} is not a valid audit action",
      },
      required: [true, "Action is required"],
    },
    entity: {
      type: String,
      enum: {
        values: Object.values(AuditEntity),
        message: "{VALUE} is not a valid audit entity",
      },
      required: [true, "Entity is required"],
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: [true, "Entity ID is required"],
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ entity: 1, entityId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ entity: 1, action: 1, createdAt: -1 });

export const AuditLog = model<IAuditLog>("AuditLog", auditLogSchema);
