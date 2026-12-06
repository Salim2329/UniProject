import mongoose from "mongoose";

// Une invitation ou une demande d'adhésion à un projet.
//
// - invitation : owner = celui qui invite, targetUserId = l'invité
// - demande    : owner = celui qui demande à rejoindre,
//                targetUserId = le propriétaire du projet
//
// Membre effectif après acceptation (statut "accepted") :
//   invitation -> targetUserId
//   demande    -> owner
const membershipSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["invitation", "demande"],
      required: true,
    },
    statut: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    // Initiateur : défini côté serveur depuis req.user.id
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Membership || mongoose.model("Membership", membershipSchema);