import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./slices/uiSlice";
import authReducer from "./slices/authSlice";
import attendanceReducer from "./slices/attendanceSlice";
import notificationsReducer from "./slices/notificationsSlice";
import reportsReducer from "./slices/reportsSlice";
import meetingsReducer from "./slices/meetingsSlice";
import candidatesReducer from "./slices/candidatesSlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    attendance: attendanceReducer,
    notifications: notificationsReducer,
    reports: reportsReducer,
    meetings: meetingsReducer,
    candidates: candidatesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

