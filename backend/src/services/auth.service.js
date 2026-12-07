import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import HttpError from "../utils/HttpError.js";
import { requireEmail, requirePassword, requireText } from "../utils/validators.js";

const SALT_ROUNDS = 10;

export const toPublicUser = (user) => ({
  id: String(user._id),
  nom: user.nom,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const createToken = (user) =>
  jwt.sign({ id: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const session = (user) => ({ token: createToken(user), user: toPublicUser(user) });

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

export const signup = async ({ nom, email, password }) => {
  const data = {
    nom: requireText(nom, { label: "Le nom", max: 80 }),
    email: requireEmail(email),
    password: await hashPassword(requirePassword(password)),
  };

  if (await User.exists({ email: data.email })) {
    throw HttpError.conflict("Cet e-mail est déjà utilisé.");
  }

  const user = await User.create(data);
  return session(user);
};

export const login = async ({ email, password }) => {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw HttpError.badRequest("E-mail et mot de passe obligatoires.");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) throw HttpError.unauthorized("Identifiants invalides.");

  return session(user);
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    throw HttpError.unauthorized("Session invalide ou expirée.");
  }
};

export const getUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw HttpError.notFound("Utilisateur introuvable.");
  return toPublicUser(user);
};

export const updateProfile = async (userId, { nom, email }) => {
  const user = await User.findById(userId);
  if (!user) throw HttpError.notFound("Utilisateur introuvable.");

  if (nom !== undefined) user.nom = requireText(nom, { label: "Le nom", max: 80 });
  if (email !== undefined) {
    const clean = requireEmail(email);
    if (clean !== user.email && (await User.exists({ email: clean }))) {
      throw HttpError.conflict("Cet e-mail est déjà utilisé.");
    }
    user.email = clean;
  }

  await user.save();
  return toPublicUser(user);
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw HttpError.notFound("Utilisateur introuvable.");

  const valid =
    typeof currentPassword === "string" &&
    (await bcrypt.compare(currentPassword, user.password));
  if (!valid) throw HttpError.badRequest("Le mot de passe actuel est incorrect.");

  user.password = await hashPassword(requirePassword(newPassword));
  await user.save();
};
