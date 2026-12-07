import mongoose from "mongoose";
import jsonOptions from "./jsonOptions.js";

export const MEMBERSHIP_TYPES = ["invitation", "demande"];
export const MEMBERSHIP_STATUTS = ["pending", "accepted", "rejected"];

// sender : qui a créé la demande ; recipient : qui doit y répondre ;
// member : qui devient membre si elle est acceptée.
const membershipSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    type: { type: String, enum: MEMBERSHIP_TYPES, required: true },
    statut: { type: String, enum: MEMBERSHIP_STATUTS, default: "pending" },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, toJSON: jsonOptions }
);

membershipSchema.index(
  { projectId: 1, member: 1 },
  { unique: true, partialFilterExpression: { statut: "pending" }, name: "unique_pending" }
);
membershipSchema.index(
  { projectId: 1, member: 1 },
  { unique: true, partialFilterExpression: { statut: "accepted" }, name: "unique_accepted" }
);
membershipSchema.index({ member: 1, statut: 1 });
membershipSchema.index({ recipient: 1, statut: 1, createdAt: -1 });
membershipSchema.index({ sender: 1, createdAt: -1 });

export default mongoose.models.Membership || mongoose.model("Membership", membershipSchema);
