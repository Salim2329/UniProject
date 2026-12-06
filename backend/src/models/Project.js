import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    categorie: { type: String, required: true, trim: true },
    dateDebut: { type: Date, required: true },
    deadline: { type: Date, required: true },
    statut: {
      type: String,
      enum: ["planifie", "en_cours", "termine"],
      default: "planifie",
    },
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "private",
    },
    // Créateur : défini côté serveur depuis req.user.id
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Encadrant facultatif : modifiable uniquement par un admin
    supervisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model("Project", projectSchema);