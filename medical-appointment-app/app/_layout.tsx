import { Slot } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Provider, useDispatch, useSelector } from "react-redux";
import { checkAuthState } from "../src/store/authSlice";
import { RootState, store } from "../src/store/store";

// Separate component for navigation logic
function RootLayoutNav() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth,
  );
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check auth state when component mounts
    const initAuth = async () => {
      await dispatch(checkAuthState() as any);
      setIsReady(true);
    };

    initAuth();
  }, []);

  // Don't render anything until we've checked auth
  if (!isReady || isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // Render the appropriate screen based on auth state
  return <Slot />;
}

// Main Root Layout
export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  );
}
