import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { addAppointment } from "../../src/store/appointmentSlice";
import { AppDispatch, RootState } from "../../src/store/store";
import { Appointment, ValidationErrors } from "../../src/types";
import { validateAppointment } from "../utils/validation";

interface FormData {
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
  duration: string;
  note: string;
}

export default function AddAppointmentScreen() {
  const [formData, setFormData] = useState<FormData>({
    patientName: "",
    doctorName: "",
    date: "",
    time: "",
    duration: "",
    note: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});

  const dispatch = useDispatch<AppDispatch>();
  const { appointments, isLoading } = useSelector(
    (state: RootState) => state.appointments,
  );

  const handleSubmit = async (): Promise<void> => {
    // Validate form
    const validationErrors = validateAppointment(
      {
        ...formData,
        duration: parseInt(formData.duration) || 0,
      } as Partial<Appointment>,
      appointments,
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // FIXED: Prepare data without undefined or empty note
    const appointmentData: any = {
      patientName: formData.patientName,
      doctorName: formData.doctorName,
      date: formData.date,
      time: formData.time,
      duration: parseInt(formData.duration),
    };

    // Only add note if it has content
    if (formData.note && formData.note.trim() !== "") {
      appointmentData.note = formData.note.trim();
    }

    // Submit to Firebase
    const resultAction = await dispatch(addAppointment(appointmentData));

    // Check if the action was fulfilled
    if (addAppointment.fulfilled.match(resultAction)) {
      Alert.alert("Success", "Appointment added successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } else if (addAppointment.rejected.match(resultAction)) {
      // This is a rejected action - has error
      const errorMessage =
        (resultAction.error?.message as string) || "Failed to add appointment";
      Alert.alert("Error", errorMessage);
    }
  };

  const updateField = (field: keyof FormData, value: string): void => {
    setFormData({ ...formData, [field]: value });
    // Clear error for this field
    if (errors[field as keyof ValidationErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          {/* Patient Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Patient Name *</Text>
            <TextInput
              style={[styles.input, errors.patientName && styles.inputError]}
              value={formData.patientName}
              onChangeText={(text) => updateField("patientName", text)}
              placeholder="Enter patient name"
              editable={!isLoading}
            />
            {errors.patientName && (
              <Text style={styles.errorText}>{errors.patientName}</Text>
            )}
          </View>

          {/* Doctor Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Doctor Name *</Text>
            <TextInput
              style={[styles.input, errors.doctorName && styles.inputError]}
              value={formData.doctorName}
              onChangeText={(text) => updateField("doctorName", text)}
              placeholder="Enter doctor name"
              editable={!isLoading}
            />
            {errors.doctorName && (
              <Text style={styles.errorText}>{errors.doctorName}</Text>
            )}
          </View>

          {/* Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date *</Text>
            <TextInput
              style={[styles.input, errors.date && styles.inputError]}
              value={formData.date}
              onChangeText={(text) => updateField("date", text)}
              placeholder="YYYY-MM-DD"
              editable={!isLoading}
            />
            {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
          </View>

          {/* Time */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Time *</Text>
            <TextInput
              style={[styles.input, errors.time && styles.inputError]}
              value={formData.time}
              onChangeText={(text) => updateField("time", text)}
              placeholder="HH:MM (24-hour format)"
              editable={!isLoading}
            />
            {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}
          </View>

          {/* Duration */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Duration (minutes) *</Text>
            <TextInput
              style={[styles.input, errors.duration && styles.inputError]}
              value={formData.duration}
              onChangeText={(text) => updateField("duration", text)}
              placeholder="30"
              keyboardType="numeric"
              editable={!isLoading}
            />
            {errors.duration && (
              <Text style={styles.errorText}>{errors.duration}</Text>
            )}
          </View>

          {/* Note (Optional) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.note}
              onChangeText={(text) => updateField("note", text)}
              placeholder="Add any additional notes"
              multiline
              numberOfLines={3}
              editable={!isLoading}
            />
          </View>

          {errors.duplicate && (
            <View style={styles.duplicateError}>
              <Text style={styles.duplicateErrorText}>{errors.duplicate}</Text>
            </View>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.submitButtonText}>Schedule Appointment</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  form: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },
  inputError: {
    borderColor: "#F44336",
  },
  errorText: {
    color: "#F44336",
    fontSize: 12,
    marginTop: 4,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  duplicateError: {
    backgroundColor: "#FFEBEE",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  duplicateErrorText: {
    color: "#F44336",
    textAlign: "center",
    fontWeight: "500",
  },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
