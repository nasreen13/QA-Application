import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  id: string;
  email: string;
  full_name: string;
  roles: string[];
}

interface AuthState {
  token: string | null;
  user: UserState | null;
  isAuthenticated: boolean;
  login: (token: string, user: UserState) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) =>
        set({
          token,
          user,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "qa-platform-auth", // unique name in localStorage
    }
  )
);
