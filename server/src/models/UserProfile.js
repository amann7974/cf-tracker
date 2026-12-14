import mongoose from "mongoose";

const contestHistorySchema = new mongoose.Schema(
  {
    contestId: { type: Number, required: true },
    contestName: { type: String, required: true },
    rank: { type: Number },
    oldRating: { type: Number },
    newRating: { type: Number },
    ratingUpdateTimeSeconds: { type: Number }
  },
  { _id: false }
);

const userProfileSchema = new mongoose.Schema(
  {
    handle: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    displayName: { type: String, trim: true },
    currentRating: { type: Number, default: 800 },
    maxRating: { type: Number, default: 800 },
    targetRating: { type: Number, default: 1400 },
    rank: { type: String, default: "unrated" },
    avatar: { type: String, default: "" },
    contestHistory: { type: [contestHistorySchema], default: [] },
    lastSyncedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const UserProfile = mongoose.model("UserProfile", userProfileSchema);
