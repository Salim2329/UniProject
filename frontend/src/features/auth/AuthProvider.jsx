import { useCallback, useEffect, useMemo, useState } from "react";
import { tokenStore } from "../../lib/api.js";
import { authApi } from "./authApi.js";
import { AuthContext } from "./authContext.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then(({ user: current }) => setUser(current))
      .catch((err) => {
        if (err.status === 401 || err.status === 404) tokenStore.clear();
      })
      .finally(() => setChecking(false));
  }, []);

  const startSession = useCallback(({ token, user: current }) => {
    tokenStore.set(token);
    setUser(current);
    return current;
  }, []);

  const value = useMemo(
    () => ({
      user,
      checking,
      login: async (email, password) => startSession(await authApi.login({ email, password })),
      signup: async (data) => startSession(await authApi.signup(data)),
      logout: () => {
        tokenStore.clear();
        setUser(null);
      },
      setUser,
    }),
    [user, checking, startSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
