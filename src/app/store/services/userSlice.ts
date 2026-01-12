import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  [key: string]: any;
}

interface UserState {
  user: User | null;
  token: string | null;
  loginTimestamp: number | null;
}

const loadState = (): UserState => {
  try {
    const user = Cookies.get("user");
    const token = Cookies.get("token");
    const loginTimestamp = Cookies.get("loginTimestamp");
    return {
      user: user ? JSON.parse(user) : null,
      token: token || null,
      loginTimestamp: loginTimestamp ? Number(loginTimestamp) : null,
    };
  } catch (error) {
    console.error("Error loading user state:", error);
    return { user: null, token: null, loginTimestamp: null };
  }
};

const initialState: UserState = loadState();

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.loginTimestamp = Date.now();
      Cookies.set("user", JSON.stringify(action.payload.user));
      Cookies.set("token", action.payload.token);
      Cookies.set("loginTimestamp", String(state.loginTimestamp));
      if (action.payload.user.role) {
        Cookies.set("role", action.payload.user.role);
      }
    },
    updateUserData: (state, action: PayloadAction<{ user: User }>) => {
      state.user = action.payload.user;
      Cookies.set("user", JSON.stringify(action.payload.user));
      if (action.payload.user.role) {
        Cookies.set("role", action.payload.user.role);
      }
    },
    clearUser: (state) => {
      state.user = null;
      state.token = null;
      state.loginTimestamp = null;
      Cookies.remove("user");
      Cookies.remove("token");
      Cookies.remove("role");
      Cookies.remove("loginTimestamp");
    },
  },
});

export const { setUser, updateUserData, clearUser } = userSlice.actions;
export default userSlice.reducer;
export const userReducer = userSlice.reducer; 
