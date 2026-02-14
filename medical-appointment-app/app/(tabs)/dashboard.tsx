import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { db } from "../../src/config/firebase";
import { AppDispatch, RootState } from "../../src/store/store";
import AppointmentCard from "../components/AppointmentCard";
import LoadingSpinner from "../components/LoadingSpinner";

export default function DashboardScreen() {
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [localAppointments, setLocalAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const { appointments, isLoading } = useSelector(
    (state: RootState) => state.appointments,
  );

  // DIRECT FIREBASE FETCH (bypass Redux)
  const fetchDirectFromFirebase = async () => {
    try {
      console.log("📥 Fetching directly from Firebase...");
      setLoading(true);

      const q = query(collection(db, "appointments"), orderBy("date", "desc"));

      const querySnapshot = await getDocs(q);
      const items: any[] = [];

      querySnapshot.forEach((doc) => {
        items.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      console.log(`✅ Fetched ${items.length} appointments`);
      setLocalAppointments(items);
      setError(null);
    } catch (err: any) {
      console.log("❌ Fetch error:", err.code, err.message);
      setError(err.message);
      Alert.alert("Error", `Failed to load: ${err.message}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load on mount
  useEffect(() => {
    fetchDirectFromFirebase();
  }, []);

  // Refresh function
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDirectFromFirebase();
  }, []);

  // Manual refresh
  const handleManualRefresh = () => {
    fetchDirectFromFirebase();
  };

  // Render empty state
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No appointments found</Text>
      <Text style={styles.emptySubtext}>Tap + to add a new appointment</Text>
    </View>
  );

  if (loading && !refreshing) {
    return <LoadingSpinner text="Loading appointments..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with refresh button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Appointments</Text>
        <TouchableOpacity
          onPress={handleManualRefresh}
          style={styles.refreshButton}
        >
          <Text style={styles.refreshText}>⟳ Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Error message if any */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
        </View>
      )}

      {/* Appointments list */}
      <FlatList
        data={localAppointments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AppointmentCard
            appointment={item}
            onRefresh={fetchDirectFromFirebase}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#007AFF"]}
            tintColor="#007AFF"
          />
        }
        ListEmptyComponent={renderEmptyList}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#007AFF",
    borderRadius: 16,
  },
  refreshText: {
    color: "white",
    fontWeight: "600",
  },
  errorBanner: {
    backgroundColor: "#FFEBEE",
    padding: 12,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F44336",
  },
  errorBannerText: {
    color: "#F44336",
    textAlign: "center",
  },
  listContent: {
    paddingVertical: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#666",
  },
});
