import mongoose from "mongoose";
import jsonOptions from "./jsonOptions.js";

export const PRIORITES = ["faible", "moyenne", "elevee"];
export const TASK_STATUTS = ["a_faire", "en_cours", "terminee"];

const taskSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, default: "", maxlength: 2000 },
    priorite: { type: String, enum: PRIORITES, default: "moyenne" },
    statut: { type: String, enum: TASK_STATUTS, default: "a_faire" },
    deadline: { type: Date, default: null },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, toJSON: jsonOptions }
);

taskSchema.index({ projectId: 1, statut: 1 });
taskSchema.index({ assignedTo: 1, statut: 1, deadline: 1 });

export default mongoose.models.Task || mongoose.model("Task", taskSchema);
