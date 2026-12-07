import mongoose from "mongoose";
import jsonOptions from "./jsonOptions.js";

export const ROLES = ["user", "admin"];

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "user" },
  },
  { timestamps: true, toJSON: jsonOptions }
);

userSchema.index({ nom: 1 });

export default mongoose.models.User || mongoose.model("User", userSchema);
