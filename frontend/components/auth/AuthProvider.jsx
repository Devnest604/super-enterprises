"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";

import AuthModal from "./AuthModal";

const AuthContext = createContext(null);

/**
 * useAuth() → { user, loading, login, signup, logout, setUser, reload, openAuth }
 * `openAuth({ mode: "login" | "signup", reason, onSuccess })` shows the sign-in modal.
 */
export const useAuth = () => useContext(AuthContext);

const hasSessionHint = () => typeof document !== "undefined" && document.cookie.includes("se_session=");

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  // True after an explicit sign-out, so protected layouts send people home rather than to /login.
  const [signedOut, setSignedOut] = useState(false);

  const reload = useCallback(async () => {
    if (!hasSessionHint()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await api("/auth/me").catch(async (e) => {
        // Expired access token: try the refresh cookie once.
        if (e.status !== 401) throw e;
        return api("/auth/refresh", { method: "POST" });
      });
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading the session from the API on mount
    reload();
  }, [reload]);

  const value = useMemo(
    () => ({
      user,
      loading,
      signedOut,
      setUser,
      reload,
      login: async (email, password) => {
        const u = await api("/auth/login", { method: "POST", body: { email, password } });
        setSignedOut(false);
        setUser(u);
        return u;
      },
      signup: async (data) => {
        const u = await api("/auth/signup", { method: "POST", body: data });
        setSignedOut(false);
        setUser(u);
        return u;
      },
      logout: async () => {
        await api("/auth/logout", { method: "POST" }).catch(() => {});
        setSignedOut(true);
        setUser(null);
      },
      openAuth: (opts = {}) => setModal({ mode: "login", ...opts }),
    }),
    [user, loading, signedOut, reload],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal state={modal} onClose={() => setModal(null)} />
    </AuthContext.Provider>
  );
}
