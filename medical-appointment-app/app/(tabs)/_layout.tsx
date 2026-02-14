import { router, Stack } from "expo-router";
import { Text, TouchableOpacity } from "react-native";
import { useDispatch } from "react-redux";
import { logoutUser } from "../../src/store/authSlice";
import { AppDispatch } from "../../src/store/store";

export default function AppLayout() {
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = async (): Promise<void> => {
    await dispatch(logoutUser());
    router.replace("/");
  };

  const handleAddAppointment = (): void => {
    router.push("/add-appointment");
  };

  return (
    <Stack>
      <Stack.Screen
        name="dashboard"
        options={{
          title: "Appointments",
          headerStyle: {
            backgroundColor: "#007AFF",
          },
          headerTintColor: "white",
          headerTitleStyle: {
            fontWeight: "600",
          },
          headerRight: () => (
            <TouchableOpacity
              onPress={handleLogout}
              style={{ marginRight: 16 }}
            >
              <Text style={{ color: "white", fontSize: 16 }}>Logout</Text>
            </TouchableOpacity>
          ),
          headerLeft: () => (
            <TouchableOpacity
              onPress={handleAddAppointment}
              style={{ marginLeft: 16 }}
            >
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
                + Add
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="add-appointment"
        options={{
          title: "New Appointment",
          headerStyle: {
            backgroundColor: "#007AFF",
          },
          headerTintColor: "white",
          headerTitleStyle: {
            fontWeight: "600",
          },
        }}
      />
    </Stack>
  );
}
