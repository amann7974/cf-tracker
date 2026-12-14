import mongoose from "mongoose";

const problemCatalogSchema = new mongoose.Schema(
  {
    problemKey: { type: String, required: true, unique: true },
    contestId: { type: Number, required: true, index: true },
    index: { type: String, required: true },
    name: { type: String, required: true },
    rating: { type: Number, default: null, index: true },
    tags: { type: [String], default: [], index: true },
    solvedCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const ProblemCatalog = mongoose.model("ProblemCatalog", problemCatalogSchema);
