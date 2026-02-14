import { Appointment, ValidationErrors } from "../../src/types";

export const validateEmail = (email: string): string => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Please enter a valid email";
  return "";
};

export const validatePassword = (password: string): string => {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return "";
};

export const validateAppointment = (
  appointment: Partial<Appointment>,
  existingAppointments: Appointment[] = [],
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!appointment.patientName?.trim()) {
    errors.patientName = "Patient name is required";
  }

  if (!appointment.doctorName?.trim()) {
    errors.doctorName = "Doctor name is required";
  }

  if (!appointment.date) {
    errors.date = "Date is required";
  } else {
    const selectedDate = new Date(appointment.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      errors.date = "Appointment date cannot be in the past";
    }
  }

  if (!appointment.time) {
    errors.time = "Time is required";
  }

  if (!appointment.duration) {
    errors.duration = "Duration is required";
  } else if (appointment.duration <= 0) {
    errors.duration = "Duration must be greater than 0 minutes";
  }

  if (appointment.doctorName && appointment.date && appointment.time) {
    const isDuplicate = existingAppointments.some(
      (apt: Appointment) =>
        apt.doctorName === appointment.doctorName &&
        apt.date === appointment.date &&
        apt.time === appointment.time &&
        apt.status !== "Cancelled",
    );

    if (isDuplicate) {
      errors.duplicate = "This doctor already has an appointment at this time";
    }
  }

  return errors;
};

export const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return new Date(dateString).toLocaleDateString("en-US", options);
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case "Scheduled":
      return "#4CAF50";
    case "Completed":
      return "#2196F3";
    case "Cancelled":
      return "#F44336";
    default:
      return "#9E9E9E";
  }
};

// ADD THIS DEFAULT EXPORT
export default {
  validateEmail,
  validatePassword,
  validateAppointment,
  formatDate,
  getStatusColor,
};
