import { createContext, useEffect, useState } from "react";
import { apiFetch, SESSION_EXPIRED_EVENT } from "../api.js";

export const AuthContext = createContext(null);
// Page d'accueil selon le rôle : admin -> /admin, les autres -> /dashboard
export const getHomePath = (user) => (user.role === "admin" ? "/admin" : "/dashboard");

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

const readStoredUser = () => {
  if (localStorage.getItem("token") === null) return null;
  try {
    const raw = localStorage.getItem("user");
    return raw === null ? null : JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  // Vrai tant qu'on vérifie le token enregistré auprès du serveur
  const [checking, setChecking] = useState(() => localStorage.getItem("token") !== null);

  useEffect(() => {
    if (localStorage.getItem("token") === null) return;

    const verify = async () => {
      try {
        const json = await apiFetch("/auth/me");
        localStorage.setItem("user", JSON.stringify(json.user));
        setUser(json.user);
      } catch (err) {
        // 401 : token expiré ou faux ; 404 : compte supprimé.
        // Une panne réseau ou une erreur 500 ne déconnecte pas.
        if (err.status === 401 || err.status === 404) {
          clearSession();
          setUser(null);
        }
      } finally {
        setChecking(false);
      }
    };

    verify();
  }, []);
    // Session refusée par le serveur en cours d'utilisation : on déconnecte
  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      setUser(null);
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    };
  }, []);

  const saveSession = (json) => {
    localStorage.setItem("token", json.token);
    localStorage.setItem("user", JSON.stringify(json.user));
    setUser(json.user);
  };

  const login = async (email, password) => {
    const json = await apiFetch("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    saveSession(json);
    return json.user;
  };

  // Le backend renvoie un token à l'inscription : on connecte directement
  const signup = async (nom, email, password) => {
    const json = await apiFetch("/auth/signup", {
      method: "POST",
      body: { nom, email, password },
    });
    saveSession(json);
    return json.user;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const value = { user, checking, login, signup, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}