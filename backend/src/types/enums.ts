export enum UserRole {
  Teacher = "Teacher",
  Candidate = "Candidate",
}

export enum MeetingType {
  Interview = "Interview",
  Review = "Review",
  Orientation = "Orientation",
  Feedback = "Feedback",
  Other = "Other",
}

export enum MeetingStatus {
  Scheduled = "Scheduled",
  InProgress = "InProgress",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export enum AttendanceStatus {
  Present = "Present",
  Late = "Late",
  LeftEarly = "LeftEarly",
  Absent = "Absent",
}

export enum NotificationType {
  MeetingScheduled = "MeetingScheduled",
  MeetingUpdated = "MeetingUpdated",
  MeetingReminder = "MeetingReminder",
  MeetingCancelled = "MeetingCancelled",
  AttendanceMarked = "AttendanceMarked",
  AttendanceSummary = "AttendanceSummary",
  System = "System",
}

export enum AuditAction {
  Create = "Create",
  Update = "Update",
  Delete = "Delete",
  Login = "Login",
  Logout = "Logout",
  JoinMeeting = "JoinMeeting",
  LeaveMeeting = "LeaveMeeting",
}

export enum AuditEntity {
  User = "User",
  Meeting = "Meeting",
  Attendance = "Attendance",
  Notification = "Notification",
}
