import User from "../models/User.js";
import HttpError from "../utils/HttpError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyToken } from "../services/auth.service.js";

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) throw HttpError.unauthorized("Non autorisé : token manquant.");

  const payload = verifyToken(token);
  const user = await User.findById(payload.id, { nom: 1, role: 1 }).lean();
  if (!user) throw HttpError.unauthorized("Session invalide ou expirée.");

  req.user = { id: String(user._id), nom: user.nom, role: user.role };
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return next(HttpError.forbidden("Accès réservé aux administrateurs."));
  }
  next();
};
