import mongoose from "mongoose";
import HttpError from "./HttpError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

export const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export const isValidId = (value) => typeof value === "string" && mongoose.isValidObjectId(value);

export const requireId = (value, message = "Identifiant invalide.") => {
  if (!isValidId(value)) throw HttpError.badRequest(message);
  return value;
};

export const requireText = (value, { label, max }) => {
  if (!isFilled(value)) throw HttpError.badRequest(`${label} est obligatoire.`);
  const text = value.trim();
  if (max && text.length > max) {
    throw HttpError.badRequest(`${label} ne doit pas dépasser ${max} caractères.`);
  }
  return text;
};

export const optionalText = (value, { label, max }) => {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw HttpError.badRequest(`${label} invalide.`);
  const text = value.trim();
  if (max && text.length > max) {
    throw HttpError.badRequest(`${label} ne doit pas dépasser ${max} caractères.`);
  }
  return text;
};

export const requireEnum = (value, allowed, message) => {
  if (!allowed.includes(value)) throw HttpError.badRequest(message);
  return value;
};

export const requireEmail = (value) => {
  if (!isFilled(value)) throw HttpError.badRequest("L'e-mail est obligatoire.");
  const email = value.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    throw HttpError.badRequest("Format d'e-mail invalide.");
  }
  return email;
};

export const requirePassword = (value) => {
  if (typeof value !== "string" || value.length < PASSWORD_MIN) {
    throw HttpError.badRequest(
      `Le mot de passe doit contenir au moins ${PASSWORD_MIN} caractères.`
    );
  }
  if (value.length > PASSWORD_MAX) {
    throw HttpError.badRequest(
      `Le mot de passe ne doit pas dépasser ${PASSWORD_MAX} caractères.`
    );
  }
  return value;
};

export const requireDate = (value, label = "Date") => {
  if (!isFilled(value)) throw HttpError.badRequest(`${label} est obligatoire.`);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw HttpError.badRequest(`${label} invalide.`);
  return date;
};

export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
