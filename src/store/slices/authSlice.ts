import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { api, setAuthToken } from "../../services/api";
import type { User } from "../../types";
function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return String(error.response?.data?.message ?? "Request failed");
  }
  return "Request failed";
}


interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialToken = localStorage.getItem("token");
const initialUser = localStorage.getItem("user");
if (initialToken) {
  setAuthToken(initialToken);
}

const initialState: AuthState = {
  token: initialToken,
  user: initialUser ? (JSON.parse(initialUser) as User) : null,
  loading: false,
  error: null,
};

export const loginAsync = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/auth/login", payload);
      return response.data as { token: string; user: User };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const registerAsync = createAsyncThunk(
  "auth/register",
  async (payload: { name: string; email: string; password: string; role: "customer" }, { rejectWithValue }) => {
    try {
      const response = await api.post("/api/auth/register", payload);
      return response.data as { message: string };
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchMeAsync = createAsyncThunk("auth/me", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/api/auth/me");
    return response.data as User;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateProfileAsync = createAsyncThunk(
  "auth/updateProfile",
  async (payload: { name: string; imageUrl: string | null }, { rejectWithValue }) => {
    try {
      const response = await api.put("/api/auth/me", payload);
      return response.data as User;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setAuthToken(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem("token", action.payload.token);
        localStorage.setItem("user", JSON.stringify(action.payload.user));
        setAuthToken(action.payload.token);
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload ?? "Login failed");
      })
      .addCase(registerAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerAsync.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload ?? "Registration failed");
      })
      .addCase(fetchMeAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(updateProfileAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfileAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        localStorage.setItem("user", JSON.stringify(action.payload));
      })
      .addCase(updateProfileAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload ?? "Update failed");
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
