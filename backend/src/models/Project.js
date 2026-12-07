import mongoose from "mongoose";
import jsonOptions from "./jsonOptions.js";

export const PROJECT_STATUTS = ["planifie", "en_cours", "termine"];
export const VISIBILITIES = ["public", "private"];

const projectSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    categorie: { type: String, required: true, trim: true, maxlength: 60 },
    dateDebut: { type: Date, required: true },
    deadline: { type: Date, required: true },
    statut: { type: String, enum: PROJECT_STATUTS, default: "planifie" },
    visibility: { type: String, enum: VISIBILITIES, default: "private" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, toJSON: jsonOptions }
);

projectSchema.index({ owner: 1, createdAt: -1 });
projectSchema.index({ visibility: 1, createdAt: -1 });
projectSchema.index({ supervisorId: 1 });

export default mongoose.models.Project || mongoose.model("Project", projectSchema);
