import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiClient } from "../../lib/api/client";

export type AttendanceStatus = "Present" | "Late" | "LeftEarly" | "Absent";

export type AttendanceRecord = {
  _id: string;
  candidate:
    | { _id: string; name: string; email: string }
    | string
    | null;
  meeting:
    | { _id: string; title: string }
    | string
    | null;
  joinTime?: string;
  leaveTime?: string;
  duration: number;
  status: AttendanceStatus;
};

type AttendanceSummary = {
  present: number;
  late: number;
  leftEarly: number;
  absent: number;
  averageDuration: number;
  total: number;
};

type AttendanceState = {
  records: AttendanceRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  summary: AttendanceSummary;
  loading: boolean;
  error: string | null;
};

type FetchAttendanceParams = {
  search?: string;
  status?: AttendanceStatus | "";
  date?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
};

const initialState: AttendanceState = {
  records: [],
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  summary: { present: 0, late: 0, leftEarly: 0, absent: 0, averageDuration: 0, total: 0 },
  loading: false,
  error: null,
};

export const fetchAttendance = createAsyncThunk(
  "attendance/fetchAttendance",
  async (params: FetchAttendanceParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/attendance", { params });
      return response.data?.data as {
        records: AttendanceRecord[];
        pagination: { page: number; limit: number; total: number; totalPages: number };
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to fetch attendance records"
        );
      }
      return rejectWithValue("Failed to fetch attendance records");
    }
  }
);

export const fetchAttendanceSummary = createAsyncThunk(
  "attendance/fetchAttendanceSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/attendance/summary");
      return response.data?.data?.summary as AttendanceSummary;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to fetch attendance summary"
        );
      }
      return rejectWithValue("Failed to fetch attendance summary");
    }
  }
);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload?.records ?? [];
        state.pagination =
          action.payload?.pagination ?? initialState.pagination;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to fetch attendance records";
      })
      .addCase(fetchAttendanceSummary.fulfilled, (state, action) => {
        state.summary = action.payload ?? initialState.summary;
      });
  },
});

export default attendanceSlice.reducer;

