import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    signInDemoUser: (state) => {
      state.user = {
        uid: "demo-user-rounak",
        displayName: "Rounak Kumar",
        email: "rounak@amazonclone.dev",
        isDemo: true,
      };
    },
    signOutUser: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, signInDemoUser, signOutUser } = userSlice.actions;

export const selectUser = (state) => state.user.user;

export default userSlice.reducer;
