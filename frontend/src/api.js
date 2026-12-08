const API_URL = "http://localhost:5000/api";

// Événement envoyé quand le serveur refuse un token en cours de session
export const SESSION_EXPIRED_EVENT = "session-expired";

// Ces routes gèrent elles-mêmes leur 401 (mauvais identifiants, vérification au démarrage)
const OWN_401_PATHS = ["/auth/login", "/auth/signup", "/auth/me"];

// Appel HTTP centralisé : ajoute le token, lit le JSON,
// et lève une Error avec le message du serveur en cas d'échec (R8.11).
export const apiFetch = async (path, { method = "GET", body } = {}) => {
  const token = localStorage.getItem("token");

  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token !== null) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error("Impossible de joindre le serveur.");
  }

  let json = {};
  try {
    json = await res.json();
  } catch (err) {
    // Réponse sans JSON : on garde un objet vide
  }

  if (!res.ok) {
    // Token refusé en cours de session : on prévient l'AuthProvider
    if (res.status === 401 && token !== null && !OWN_401_PATHS.includes(path)) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    const error = new Error(json.message || "Erreur serveur.");
    error.status = res.status;
    throw error;
  }

  return json;
};