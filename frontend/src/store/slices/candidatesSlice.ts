import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiClient } from "../../lib/api/client";
import type { Meeting } from "./meetingsSlice";

export type CandidateAttendanceRecord = {
  _id: string;
  candidate:
    | { _id: string; name: string; email: string; role?: string }
    | string
    | null;
  meeting:
    | {
        _id: string;
        title: string;
        startTime?: string;
        endTime?: string;
        status?: string;
      }
    | string
    | null;
  joinTime?: string;
  leaveTime?: string;
  duration: number;
  status: "Present" | "Late" | "LeftEarly" | "Absent";
};

type CandidatesState = {
  attendanceRecords: CandidateAttendanceRecord[];
  upcomingMeetings: Meeting[];
  loading: boolean;
  error: string | null;
};

const initialState: CandidatesState = {
  attendanceRecords: [],
  upcomingMeetings: [],
  loading: false,
  error: null,
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ?? fallback
    );
  }
  return fallback;
};

export const fetchCandidateAttendance = createAsyncThunk(
  "candidates/fetchCandidateAttendance",
  async (candidateId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/attendance/candidate/${candidateId}`);
      return response.data?.data?.records as CandidateAttendanceRecord[];
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch candidate attendance")
      );
    }
  }
);

export const fetchCandidateUpcomingMeetings = createAsyncThunk(
  "candidates/fetchCandidateUpcomingMeetings",
  async (candidateId: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/meetings", {
        params: { status: "Scheduled", limit: 100, page: 1, sortOrder: "asc" },
      });
      const meetings = (response.data?.data?.meetings ?? []) as Meeting[];
      return meetings.filter((meeting) =>
        (meeting.candidates ?? []).some((candidate) => {
          if (typeof candidate === "string") {
            return candidate === candidateId;
          }
          const id = candidate.id ?? candidate._id;
          return String(id) === candidateId;
        })
      );
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch upcoming meetings")
      );
    }
  }
);

const candidatesSlice = createSlice({
  name: "candidates",
  initialState,
  reducers: {
    clearCandidateDetail(state) {
      state.attendanceRecords = [];
      state.upcomingMeetings = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCandidateAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.attendanceRecords = action.payload ?? [];
      })
      .addCase(fetchCandidateAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ?? "Failed to fetch candidate attendance";
      })
      .addCase(fetchCandidateUpcomingMeetings.fulfilled, (state, action) => {
        state.upcomingMeetings = action.payload ?? [];
      })
      .addCase(fetchCandidateUpcomingMeetings.rejected, (state, action) => {
        state.error =
          (action.payload as string) ?? "Failed to fetch upcoming meetings";
      });
  },
});

export const { clearCandidateDetail } = candidatesSlice.actions;
export default candidatesSlice.reducer;
