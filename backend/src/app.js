import express from "express";
import cors from "cors";
import helmet from "helmet";

const app = express();

// 1. Sécurité des en-têtes HTTP
app.use(helmet());

// 2. Autoriser uniquement le frontend
app.use(cors({ origin: process.env.CLIENT_URL }));

// 3. Lire le JSON du corps des requêtes
app.use(express.json({ limit: "10kb" }));

// 4. Routes
// Route TEMPORAIRE de test, à supprimer après l'étape 2.1
app.get("/api/health", (req, res) => {
  res.json({ message: "API UniProject opérationnelle." });
});

// 5. Route introuvable (404)
app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable." });
});

// 6. Gestionnaire d'erreurs (la pile reste dans le terminal)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON invalide." });
  }
  res.status(500).json({ message: "Erreur serveur." });
});

export default app;