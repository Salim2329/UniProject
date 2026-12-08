import User from "../models/User.js";

export const searchUserByEmail = async (req, res) => {
  try {
    const { email } = req.query;

    // Doit être une chaîne : refuse email[$ne]=x et les tableaux
    if (typeof email !== "string" || email.trim() === "") {
      return res.status(400).json({ message: "L'e-mail est obligatoire." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    // Seulement id et nom, jamais l'e-mail
    res.json({ user: { id: user._id, nom: user.nom } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};