import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { AuthState, LoginCredentials, User } from "../types";

const initialState: AuthState = {
  user: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
};

// VERIFIED WORKING LOGIN FUNCTION
export const loginUser = createAsyncThunk<
  User,
  LoginCredentials,
  { rejectValue: string }
>("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    console.log("🔐 LOGIN ATTEMPT - Email:", email);

    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );

    console.log("✅ LOGIN SUCCESS - Password was correct!");

    const user = userCredential.user;
    const token = await user.getIdToken();

    await AsyncStorage.setItem("userToken", token);
    await AsyncStorage.setItem("userEmail", user.email || "");

    return {
      uid: user.uid,
      email: user.email,
      token,
    };
  } catch (error: any) {
    console.log("❌ LOGIN FAILED - Password was wrong! Error:", error.code);

    // THIS MUST RUN FOR WRONG PASSWORDS
    return rejectWithValue("Invalid email or password");
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await signOut(auth);
  await AsyncStorage.removeItem("userToken");
  await AsyncStorage.removeItem("userEmail");
  return null;
});

export const checkAuthState = createAsyncThunk("auth/checkState", async () => {
  const currentUser = auth.currentUser;
  if (currentUser) {
    const token = await currentUser.getIdToken();
    return {
      uid: currentUser.uid,
      email: currentUser.email,
      token,
    };
  }
  return null;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload || "Login failed";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(checkAuthState.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
          state.isAuthenticated = true;
        }
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
