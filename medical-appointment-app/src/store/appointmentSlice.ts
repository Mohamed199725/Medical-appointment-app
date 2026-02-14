import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  addAppointment as addAppointmentService,
  deleteAppointment as deleteAppointmentService,
  fetchAppointments as fetchAppointmentsService,
  updateAppointment as updateAppointmentService,
  updateAppointmentStatus as updateStatusService,
} from "../services/appointmentService";
import { Appointment, AppointmentsState, AppointmentStatus } from "../types";

const initialState: AppointmentsState = {
  appointments: [],
  isLoading: false,
  error: null,
  lastFetched: null,
};

// ============= READ =============
export const fetchAppointments = createAsyncThunk(
  "appointments/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const result = await fetchAppointmentsService();
      if (result.success && result.data) {
        return result.data;
      }
      return rejectWithValue(result.error || "Failed to fetch");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

// ============= CREATE =============
export const addAppointment = createAsyncThunk(
  "appointments/add",
  async (
    appointmentData: Omit<
      Appointment,
      "id" | "status" | "createdAt" | "updatedAt"
    >,
    { rejectWithValue, getState },
  ) => {
    try {
      const state = getState() as { appointments: AppointmentsState };
      const existingAppointments = state.appointments.appointments;

      const isDuplicate = existingAppointments.some(
        (apt: Appointment) =>
          apt.doctorName === appointmentData.doctorName &&
          apt.date === appointmentData.date &&
          apt.time === appointmentData.time &&
          apt.status !== "Cancelled",
      );

      if (isDuplicate) {
        return rejectWithValue(
          "This doctor already has an appointment at this time",
        );
      }

      const result = await addAppointmentService(appointmentData);
      if (result.success && result.data) {
        return result.data;
      }
      return rejectWithValue(result.error || "Failed to add");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

// ============= UPDATE =============
export const updateAppointment = createAsyncThunk(
  "appointments/update",
  async (
    { id, updates }: { id: string; updates: Partial<Appointment> },
    { rejectWithValue },
  ) => {
    try {
      const result = await updateAppointmentService(id, updates);
      if (result.success && result.data) {
        return result.data;
      }
      return rejectWithValue(result.error || "Failed to update");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

// ============= UPDATE STATUS =============
export const updateAppointmentStatus = createAsyncThunk(
  "appointments/updateStatus",
  async (
    { id, status }: { id: string; status: AppointmentStatus },
    { rejectWithValue },
  ) => {
    try {
      const result = await updateStatusService(id, status);
      if (result.success && result.data) {
        return result.data;
      }
      return rejectWithValue(result.error || "Failed to update status");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

// ============= DELETE =============
export const deleteAppointment = createAsyncThunk(
  "appointments/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      const result = await deleteAppointmentService(id);
      if (result.success) {
        return id;
      }
      return rejectWithValue(result.error || "Failed to delete");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  },
);

const appointmentSlice = createSlice({
  name: "appointments",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchAppointments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        fetchAppointments.fulfilled,
        (state, action: PayloadAction<Appointment[]>) => {
          state.isLoading = false;
          state.appointments = action.payload;
          state.lastFetched = new Date().toISOString();
        },
      )
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Add
      .addCase(addAppointment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        addAppointment.fulfilled,
        (state, action: PayloadAction<Appointment>) => {
          state.isLoading = false;
          state.appointments = [action.payload, ...state.appointments];
        },
      )
      .addCase(addAppointment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Update
      .addCase(
        updateAppointment.fulfilled,
        (state, action: PayloadAction<Appointment>) => {
          const index = state.appointments.findIndex(
            (a) => a.id === action.payload.id,
          );
          if (index !== -1) {
            state.appointments[index] = {
              ...state.appointments[index],
              ...action.payload,
            };
          }
        },
      )

      // Update Status
      .addCase(
        updateAppointmentStatus.fulfilled,
        (state, action: PayloadAction<Appointment>) => {
          const index = state.appointments.findIndex(
            (a) => a.id === action.payload.id,
          );
          if (index !== -1) {
            state.appointments[index].status = action.payload.status;
          }
        },
      )

      // Delete
      .addCase(
        deleteAppointment.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.appointments = state.appointments.filter(
            (a) => a.id !== action.payload,
          );
        },
      );
  },
});

export const { clearError } = appointmentSlice.actions;
export default appointmentSlice.reducer;
