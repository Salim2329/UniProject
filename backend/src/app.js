import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import membershipRoutes from "./routes/membership.routes.js";
import taskRoutes from "./routes/task.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();

// 1. Sécurité des en-têtes HTTP
app.use(helmet());

// 2. Autoriser uniquement le frontend
app.use(cors({ origin: process.env.CLIENT_URL }));

// 3. Lire le JSON du corps des requêtes
app.use(express.json({ limit: "10kb" }));

// 4. Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);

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