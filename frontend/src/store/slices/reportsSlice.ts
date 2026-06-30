import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiClient } from "../../lib/api/client";

export type ReportAttendanceStatus = "Present" | "Late" | "LeftEarly" | "Absent";

type ReportsState = {
  dashboard: {
    totalMeetings: number;
    totalCandidates: number;
    attendancePercentage: number;
    averageMeetingDuration: number;
  };
  charts: {
    attendanceTrend: Array<{ date: string; attendance: number }>;
    meetingStatus: Array<{ name: string; value: number }>;
    monthlyMeetings: Array<{ month: string; meetings: number }>;
  };
  rows: Array<{
    id: string;
    meetingName: string;
    candidateName: string;
    candidateEmail: string;
    joinTime?: string;
    leaveTime?: string;
    duration: number;
    status: ReportAttendanceStatus;
  }>;
  pagination: { page: number; limit: number; total: number; totalPages: number };
  loading: boolean;
  error: string | null;
};

type FetchReportRowsParams = {
  search?: string;
  status?: ReportAttendanceStatus | "";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
};

const initialState: ReportsState = {
  dashboard: {
    totalMeetings: 0,
    totalCandidates: 0,
    attendancePercentage: 0,
    averageMeetingDuration: 0,
  },
  charts: {
    attendanceTrend: [],
    meetingStatus: [],
    monthlyMeetings: [],
  },
  rows: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  loading: false,
  error: null,
};

export const fetchDashboardReport = createAsyncThunk(
  "reports/fetchDashboardReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/reports/dashboard");
      return response.data?.data as ReportsState["dashboard"];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to load dashboard report"
        );
      }
      return rejectWithValue("Failed to load dashboard report");
    }
  }
);

export const fetchMeetingsReport = createAsyncThunk(
  "reports/fetchMeetingsReport",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/reports/meetings");
      return response.data?.data as ReportsState["charts"];
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to load meeting analytics"
        );
      }
      return rejectWithValue("Failed to load meeting analytics");
    }
  }
);

export const fetchAttendanceReport = createAsyncThunk(
  "reports/fetchAttendanceReport",
  async (params: FetchReportRowsParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/reports/attendance", { params });
      return response.data?.data as {
        rows: ReportsState["rows"];
        pagination: ReportsState["pagination"];
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to load attendance report rows"
        );
      }
      return rejectWithValue("Failed to load attendance report rows");
    }
  }
);

const reportsSlice = createSlice({
  name: "reports",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMeetingsReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardReport.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload ?? initialState.dashboard;
      })
      .addCase(fetchMeetingsReport.fulfilled, (state, action) => {
        state.loading = false;
        state.charts = action.payload ?? initialState.charts;
      })
      .addCase(fetchAttendanceReport.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload?.rows ?? [];
        state.pagination = action.payload?.pagination ?? initialState.pagination;
      })
      .addCase(fetchDashboardReport.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to load reports";
      })
      .addCase(fetchMeetingsReport.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to load reports";
      })
      .addCase(fetchAttendanceReport.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to load reports";
      });
  },
});

export default reportsSlice.reducer;

