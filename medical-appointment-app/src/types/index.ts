// ============================================
// TYPES & INTERFACES - Type-safe everywhere!
// ============================================

// User/Auth Types
export interface User {
  uid: string;
  email: string | null;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Appointment Types
export type AppointmentStatus = "Scheduled" | "Completed" | "Cancelled";

export interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  date: string; // ISO date format: YYYY-MM-DD
  time: string; // HH:MM format
  duration: number; // minutes
  status: AppointmentStatus;
  note?: string; // optional field
  createdAt?: any; // Firebase Timestamp
  updatedAt?: any; // Firebase Timestamp
}

export interface AppointmentInput {
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  note?: string;
}

// Validation Types
export interface ValidationErrors {
  patientName?: string;
  doctorName?: string;
  date?: string;
  time?: string;
  duration?: string;
  duplicate?: string;
}

// Redux State Types
export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export interface AppointmentsState {
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
  lastFetched: string | null;
}

// Firebase Config Type
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// Service Response Type
export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
