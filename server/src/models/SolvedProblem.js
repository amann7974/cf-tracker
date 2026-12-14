import mongoose from "mongoose";

const solvedProblemSchema = new mongoose.Schema(
  {
    handle: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true
    },
    problemKey: { type: String, required: true, trim: true },
    contestId: { type: Number, default: null },
    index: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    rating: { type: Number, default: null },
    tags: { type: [String], default: [], index: true },
    solvedAt: { type: Date, default: Date.now },
    isContestSolve: { type: Boolean, default: false },
    attemptsBeforeAc: { type: Number, default: 1, min: 1 },
    solveMode: {
      type: String,
      enum: ["solo", "hint", "editorial"],
      default: "solo"
    },
    clarityScore: { type: Number, min: 1, max: 5, default: 4 },
    mistakeTags: { type: [String], default: [] },
    notes: { type: String, default: "" },
    nextReviewDate: { type: Date, default: null },
    reviewCount: { type: Number, default: 0 },
    source: {
      type: String,
      enum: ["codeforces", "manual", "seed"],
      default: "codeforces"
    }
  },
  { timestamps: true }
);

solvedProblemSchema.index({ handle: 1, problemKey: 1 }, { unique: true });

export const SolvedProblem = mongoose.model("SolvedProblem", solvedProblemSchema);
