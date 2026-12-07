import mongoose from "mongoose";
import HttpError from "../utils/HttpError.js";

export const notFound = (req, res) => {
  res.status(404).json({ message: "Route introuvable." });
};

// Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres.
export const errorHandler = (err, req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON invalide." });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: "Données invalides." });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Identifiant invalide." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "Cette ressource existe déjà." });
  }

  console.error(err);
  res.status(500).json({ message: "Erreur serveur." });
};
