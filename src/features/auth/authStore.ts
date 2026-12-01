import { create } from "zustand";
import type { Session, Subscription } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { loadIdentity, loginWithEmail, logout, registerWithEmail, sendPasswordReset } from "./authService";
import type { AppIdentity } from "./types";

type AuthState = {
  status: "loading" | "signedOut" | "signedIn" | "error";
  session: Session | null;
  identity: AppIdentity | null;
  error: string | null;
  passwordRecovery: boolean;
  initialize: () => () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, username: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  setSession: (session: Session | null) => Promise<void>;
};

let subscription: Subscription | undefined;
let requestId = 0;

export const useAuthStore = create<AuthState>((set, get) => ({
  status: "loading",
  session: null,
  identity: null,
  error: null,
  passwordRecovery: false,

  initialize: () => {
    if (!subscription) {
      const { data } = getSupabaseClient().auth.onAuthStateChange((event, session) => {
        // Defer Supabase calls until its auth callback has returned.
        if (event === "PASSWORD_RECOVERY") set({ passwordRecovery: true });
        queueMicrotask(() => { void get().setSession(session); });
      });
      subscription = data.subscription;
    }
    void getSupabaseClient().auth.getSession().then(({ data, error }) => {
      if (error) set({ status: "error", error: error.message });
      else void get().setSession(data.session);
    });
    return () => {
      subscription?.unsubscribe();
      subscription = undefined;
    };
  },

  setSession: async (session) => {
    const currentRequest = ++requestId;
    if (!session) {
      set({ status: "signedOut", session: null, identity: null, error: null, passwordRecovery: false });
      return;
    }
    set({ status: "loading", session, identity: null, error: null });
    try {
      const identity = await loadIdentity(session);
      if (currentRequest === requestId) set({ status: "signedIn", session, identity, error: null });
    } catch (error) {
      if (currentRequest === requestId) {
        set({ status: "error", session, identity: null, error: error instanceof Error ? error.message : "Không thể tải hồ sơ tài khoản." });
      }
    }
  },

  signIn: async (email, password) => {
    set({ status: "loading", error: null });
    try { await get().setSession(await loginWithEmail(email, password)); }
    catch (error) { set({ status: "signedOut", error: error instanceof Error ? error.message : "Đăng nhập thất bại." }); throw error; }
  },

  signUp: async (email, password, fullName, username) => {
    set({ status: "loading", error: null });
    try {
      const result = await registerWithEmail(email, password, fullName, username);
      if (result.session) await get().setSession(result.session);
      else set({ status: "signedOut", session: null, identity: null });
      return !result.session;
    } catch (error) {
      set({ status: "signedOut", error: error instanceof Error ? error.message : "Đăng ký thất bại." });
      throw error;
    }
  },

  signOut: async () => {
    try {
      await logout();
      set({ status: "signedOut", session: null, identity: null, error: null, passwordRecovery: false });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Không thể đăng xuất." });
    }
  },
  resetPassword: sendPasswordReset,
  updatePassword: async (password) => {
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    if (error) throw new Error(error.message);
    set({ passwordRecovery: false });
  },
}));
