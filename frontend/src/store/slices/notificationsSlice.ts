import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiClient } from "../../lib/api/client";

export type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
};

type NotificationsState = {
  items: NotificationItem[];
  unreadCount: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
  loading: boolean;
  error: string | null;
};

type FetchNotificationsParams = {
  page?: number;
  limit?: number;
  search?: string;
  isRead?: "true" | "false" | "";
};

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
  loading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (params: FetchNotificationsParams, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/notifications", { params });
      return response.data?.data as {
        notifications: NotificationItem[];
        unreadCount: number;
        pagination: NotificationsState["pagination"];
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to load notifications"
        );
      }
      return rejectWithValue("Failed to load notifications");
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to mark notification as read"
        );
      }
      return rejectWithValue("Failed to mark notification as read");
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (_, { rejectWithValue }) => {
    try {
      await apiClient.patch("/notifications/read-all");
      return true;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to mark all notifications as read"
        );
      }
      return rejectWithValue("Failed to mark all notifications as read");
    }
  }
);

export const deleteNotification = createAsyncThunk(
  "notifications/deleteNotification",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/notifications/${id}`);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          (error.response?.data as { message?: string } | undefined)?.message ??
            "Failed to delete notification"
        );
      }
      return rejectWithValue("Failed to delete notification");
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.notifications ?? [];
        state.unreadCount = action.payload?.unreadCount ?? 0;
        state.pagination = action.payload?.pagination ?? initialState.pagination;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Failed to load notifications";
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item._id === action.payload ? { ...item, isRead: true } : item
        );
        state.unreadCount = Math.max(
          0,
          state.items.filter((item) => !item.isRead).length
        );
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.items = state.items.map((item) => ({ ...item, isRead: true }));
        state.unreadCount = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload);
        state.unreadCount = state.items.filter((item) => !item.isRead).length;
      });
  },
});

export default notificationsSlice.reducer;

