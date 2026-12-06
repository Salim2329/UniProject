import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Token : id et rôle uniquement, jamais de mot de passe
const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

// Réponse limitée à id, nom, email, role
const formatUser = (user) => ({
  id: user._id,
  nom: user.nom,
  email: user.email,
  role: user.role,
});

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export const signup = async (req, res) => {
  try {
    const { nom, email, password, role } = req.body;

    if (!isFilled(nom) || !isFilled(email) || !isFilled(password)) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    if (role !== undefined && role !== "user" && role !== "admin") {
      return res.status(400).json({ message: "Rôle invalide." });
    }

    if (role === "admin" && process.env.ALLOW_ADMIN_SIGNUP !== "true") {
      return res.status(403).json({ message: "L'inscription admin est désactivée." });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      nom,
      email: cleanEmail,
      password: hash,
      role: role === "admin" ? "admin" : "user",
    });

    res.status(201).json({ token: createToken(user), user: formatUser(user) });
  } catch (err) {
    // 11000 : deux inscriptions simultanées avec le même e-mail
    if (err.code === 11000) {
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });
    }
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!isFilled(email) || !isFilled(password)) {
      return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

    const passwordOk = user && (await bcrypt.compare(password, user.password));
    if (!passwordOk) {
      return res.status(401).json({ message: "Identifiants invalides." });
    }

    res.json({ token: createToken(user), user: formatUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};
export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }
    res.json({ user: formatUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};