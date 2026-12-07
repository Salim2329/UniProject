const required = ["MONGO_URI", "JWT_SECRET"];

export const assertEnv = () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Variables d'environnement manquantes : ${missing.join(", ")}`);
  }
  if (process.env.JWT_SECRET.startsWith("remplacer")) {
    throw new Error("Remplacez JWT_SECRET dans backend/.env par une chaîne aléatoire.");
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET doit contenir au moins 32 caractères.");
  }
};

export const env = {
  get port() {
    return Number(process.env.PORT) || 5000;
  },
  get mongoUri() {
    return process.env.MONGO_URI;
  },
  get jwtSecret() {
    return process.env.JWT_SECRET;
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || "7d";
  },
  get clientUrls() {
    return (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);
  },
  get trustProxy() {
    return process.env.TRUST_PROXY === "true";
  },
  get authRateLimitMax() {
    return Number(process.env.AUTH_RATE_LIMIT_MAX) || 20;
  },
};
