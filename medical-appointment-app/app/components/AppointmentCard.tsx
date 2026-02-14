import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../../src/config/firebase";

interface AppointmentCardProps {
  appointment: {
    id: string;
    patientName: string;
    doctorName: string;
    date: string;
    time: string;
    duration: number;
    status: string;
    note?: string;
  };
  onRefresh?: () => void;
}

export default function AppointmentCard({
  appointment,
  onRefresh,
}: AppointmentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(appointment.status);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "#4CAF50";
      case "Completed":
        return "#2196F3";
      case "Cancelled":
        return "#F44336";
      default:
        return "#999";
    }
  };

  // ===== DELETE FUNCTION WITH FULL ERROR DETAILS =====
  const handleDelete = async () => {
    Alert.alert(
      "🗑️ Delete Appointment",
      "Are you sure you want to delete this appointment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Delete",
          style: "destructive",
          onPress: async () => {
            try {
              console.log("1. Starting delete for ID:", appointment.id);

              // Get reference to the document
              const appointmentRef = doc(db, "appointments", appointment.id);
              console.log("2. Got document reference");

              // Try to delete
              await deleteDoc(appointmentRef);
              console.log("3. Delete successful!");

              // Show success
              Alert.alert("✅ Success", "Appointment deleted successfully");

              // Hide this card
              setCurrentStatus("DELETED");

              // Call refresh if provided
              if (onRefresh) onRefresh();
            } catch (error: any) {
              console.log("❌ ERROR DETAILS:");
              console.log("Code:", error.code);
              console.log("Message:", error.message);
              console.log("Full error:", error);

              // Show detailed error
              Alert.alert(
                "❌ Delete Failed",
                `Code: ${error.code || "unknown"}\nMessage: ${error.message || "Unknown error"}\n\nCheck Firebase Rules!`,
              );
            }
          },
        },
      ],
    );
  };

  // ===== UPDATE STATUS WITH FULL ERROR DETAILS =====
  const updateStatus = async (newStatus: string) => {
    try {
      console.log(`1. Updating ${appointment.id} to ${newStatus}`);

      const appointmentRef = doc(db, "appointments", appointment.id);
      console.log("2. Got reference");

      await updateDoc(appointmentRef, {
        status: newStatus,
      });
      console.log("3. Update successful!");

      setCurrentStatus(newStatus);
      Alert.alert("✅ Success", `Status changed to ${newStatus}`);

      if (onRefresh) onRefresh();
    } catch (error: any) {
      console.log("❌ ERROR DETAILS:");
      console.log("Code:", error.code);
      console.log("Message:", error.message);

      Alert.alert(
        "❌ Update Failed",
        `Code: ${error.code || "unknown"}\nMessage: ${error.message || "Unknown error"}\n\nCheck Firebase Rules!`,
      );
    }
  };

  if (currentStatus === "DELETED") {
    return null;
  }

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.patientName}>{appointment.patientName}</Text>
          <Text style={styles.doctorName}>Dr. {appointment.doctorName}</Text>
        </View>

        {/* Status Badge - Tappable */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert("📅 Change Status", "Select new status:", [
              {
                text: "📝 Scheduled",
                onPress: () => updateStatus("Scheduled"),
              },
              {
                text: "✅ Completed",
                onPress: () => updateStatus("Completed"),
              },
              {
                text: "❌ Cancelled",
                onPress: () => updateStatus("Cancelled"),
              },
              { text: "Cancel", style: "cancel" },
            ])
          }
        >
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(currentStatus) },
            ]}
          >
            <Text style={styles.statusText}>{currentStatus}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Details */}
      <View style={styles.details}>
        <Text style={styles.detailText}>📅 Date: {appointment.date}</Text>
        <Text style={styles.detailText}>⏰ Time: {appointment.time}</Text>
        <Text style={styles.detailText}>
          ⏱️ Duration: {appointment.duration} min
        </Text>
      </View>

      {/* Expand/Collapse Button */}
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        style={styles.expandButton}
      >
        <Text style={styles.expandText}>
          {expanded ? "▲ Show Less" : "▼ Show Options"}
        </Text>
      </TouchableOpacity>

      {/* Expanded Section */}
      {expanded && (
        <View style={styles.expandedSection}>
          {appointment.note ? (
            <View style={styles.noteContainer}>
              <Text style={styles.noteLabel}>📝 Note:</Text>
              <Text style={styles.noteText}>{appointment.note}</Text>
            </View>
          ) : null}

          {/* Status Button */}
          <TouchableOpacity
            style={[styles.button, styles.statusButton]}
            onPress={() =>
              Alert.alert("Change Status", "Select new status:", [
                { text: "Scheduled", onPress: () => updateStatus("Scheduled") },
                { text: "Completed", onPress: () => updateStatus("Completed") },
                { text: "Cancelled", onPress: () => updateStatus("Cancelled") },
                { text: "Cancel", style: "cancel" },
              ])
            }
          >
            <Text style={styles.buttonText}>Change Status</Text>
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Text style={styles.buttonText}>🗑️ Delete Appointment</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  patientName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  doctorName: {
    fontSize: 14,
    color: "#666",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  details: {
    marginBottom: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
  },
  detailText: {
    fontSize: 14,
    paddingVertical: 2,
  },
  expandButton: {
    padding: 8,
    alignItems: "center",
  },
  expandText: {
    color: "#007AFF",
  },
  expandedSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  noteContainer: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  noteLabel: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  noteText: {
    color: "#333",
  },
  button: {
    padding: 14,
    borderRadius: 8,
    marginVertical: 6,
    alignItems: "center",
  },
  statusButton: {
    backgroundColor: "#2196F3",
  },
  deleteButton: {
    backgroundColor: "#F44336",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
