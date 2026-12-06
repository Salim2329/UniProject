import User from "../models/User.js";
import Project from "../models/Project.js";

export const getUsers = async (req, res) => {
  try {
    const all = await User.find().sort({ createdAt: -1 });

    // Réponse construite à la main : jamais de mot de passe
    const users = all.map((u) => ({
      id: u._id,
      nom: u.nom,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    }));

    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

export const getStats = async (req, res) => {
  try {
    const users = await User.find();
    const projects = await Project.find();

    const stats = {
      totalUsers: users.length,
      totalProjects: projects.length,
      publicProjects: projects.filter((p) => p.visibility === "public").length,
      privateProjects: projects.filter((p) => p.visibility === "private").length,
    };

    res.json({ stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
};