import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiClient } from "../../lib/api/client";

export type MeetingStatus = "Scheduled" | "Completed" | "Cancelled" | "InProgress";
export type MeetingType = "Interview" | "Review" | "Orientation" | "Feedback" | "Other";

export type MeetingCandidate = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
};

export type MeetingTeacher = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
};

export type Meeting = {
  id: string;
  title: string;
  description?: string;
  meetingType: MeetingType;
  teacher: MeetingTeacher | string;
  candidates: Array<MeetingCandidate | string>;
  startTime: string;
  endTime: string;
  meetLink?: string;
  status: MeetingStatus;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
};

type MeetingsState = {
  meetings: Meeting[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  selectedMeeting: Meeting | null;
  candidateOptions: Array<{ id: string; name: string; email: string }>;
  loading: boolean;
  detailLoading: boolean;
  saving: boolean;
  error: string | null;
  detailError: string | null;
  saveError: string | null;
};

export type FetchMeetingsParams = {
  search?: string;
  status?: MeetingStatus | "";
  meetingType?: MeetingType | "";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
};

export type MeetingPayload = {
  title: string;
  description?: string;
  meetingType: MeetingType;
  candidates?: string[];
  startTime: string;
  endTime: string;
  meetLink?: string;
  status?: MeetingStatus;
  notes?: string;
};

const initialState: MeetingsState = {
  meetings: [],
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  selectedMeeting: null,
  candidateOptions: [],
  loading: false,
  detailLoading: false,
  saving: false,
  error: null,
  detailError: null,
  saveError: null,
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ?? fallback
    );
  }
  return fallback;
};

const extractCandidateOptions = (meetings: Meeting[]) => {
  const map = new Map<string, { id: string; name: string; email: string }>();

  for (const meeting of meetings) {
    for (const candidate of meeting.candidates ?? []) {
      if (typeof candidate === "object" && candidate) {
        const id = candidate.id ?? candidate._id;
        if (id && candidate.name && candidate.email) {
          map.set(String(id), {
            id: String(id),
            name: candidate.name,
            email: candidate.email,
          });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
};

export const fetchMeetings = createAsyncThunk(
  "meetings/fetchMeetings",
  async (params: FetchMeetingsParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/meetings", { params });
      return response.data?.data as {
        meetings: Meeting[];
        pagination: MeetingsState["pagination"];
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch meetings"));
    }
  }
);

export const fetchMeetingById = createAsyncThunk(
  "meetings/fetchMeetingById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/meetings/${id}`);
      return response.data?.data?.meeting as Meeting;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch meeting"));
    }
  }
);

export const fetchCandidateOptions = createAsyncThunk(
  "meetings/fetchCandidateOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/meetings", {
        params: { page: 1, limit: 100, sortOrder: "desc" },
      });
      const meetings = (response.data?.data?.meetings ?? []) as Meeting[];
      return extractCandidateOptions(meetings);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load candidate options")
      );
    }
  }
);

export const createMeeting = createAsyncThunk(
  "meetings/createMeeting",
  async (payload: MeetingPayload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/meetings", payload);
      return response.data?.data?.meeting as Meeting;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to create meeting"));
    }
  }
);

export const updateMeeting = createAsyncThunk(
  "meetings/updateMeeting",
  async (
    { id, payload }: { id: string; payload: MeetingPayload },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiClient.put(`/meetings/${id}`, payload);
      return response.data?.data?.meeting as Meeting;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update meeting"));
    }
  }
);

export const deleteMeeting = createAsyncThunk(
  "meetings/deleteMeeting",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/meetings/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to delete meeting"));
    }
  }
);

const meetingsSlice = createSlice({
  name: "meetings",
  initialState,
  reducers: {
    clearSelectedMeeting(state) {
      state.selectedMeeting = null;
      state.detailError = null;
    },
    clearSaveError(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMeetings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMeetings.fulfilled, (state, action) => {
        state.loading = false;
        state.meetings = action.payload?.meetings ?? [];
        state.pagination = action.payload?.pagination ?? initialState.pagination;
      })
      .addCase(fetchMeetings.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to fetch meetings";
      })
      .addCase(fetchMeetingById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchMeetingById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedMeeting = action.payload ?? null;
      })
      .addCase(fetchMeetingById.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = (action.payload as string) ?? "Failed to fetch meeting";
        state.selectedMeeting = null;
      })
      .addCase(fetchCandidateOptions.fulfilled, (state, action) => {
        state.candidateOptions = action.payload ?? [];
      })
      .addCase(createMeeting.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(createMeeting.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createMeeting.rejected, (state, action) => {
        state.saving = false;
        state.saveError = (action.payload as string) ?? "Failed to create meeting";
      })
      .addCase(updateMeeting.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(updateMeeting.fulfilled, (state, action) => {
        state.saving = false;
        state.selectedMeeting = action.payload ?? state.selectedMeeting;
      })
      .addCase(updateMeeting.rejected, (state, action) => {
        state.saving = false;
        state.saveError = (action.payload as string) ?? "Failed to update meeting";
      })
      .addCase(deleteMeeting.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(deleteMeeting.fulfilled, (state, action) => {
        state.saving = false;
        state.meetings = state.meetings.filter((m) => m.id !== action.payload);
        if (state.selectedMeeting?.id === action.payload) {
          state.selectedMeeting = null;
        }
      })
      .addCase(deleteMeeting.rejected, (state, action) => {
        state.saving = false;
        state.saveError = (action.payload as string) ?? "Failed to delete meeting";
      });
  },
});

export const { clearSelectedMeeting, clearSaveError } = meetingsSlice.actions;
export default meetingsSlice.reducer;
