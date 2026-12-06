import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    priorite: {
      type: String,
      enum: ["faible", "moyenne", "elevee"],
      default: "moyenne",
    },
    statut: {
      type: String,
      enum: ["a_faire", "en_cours", "terminee"],
      default: "a_faire",
    },
    deadline: { type: Date },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    // Membre assigné (facultatif) : doit être membre accepté du projet
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // Créateur : défini côté serveur depuis req.user.id
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Task || mongoose.model("Task", taskSchema);