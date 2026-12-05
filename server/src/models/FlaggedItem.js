const mongoose = require("mongoose");

const flaggedItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["listing", "account"], required: true },
    listingId: { type: mongoose.Schema.Types.Mixed, default: null },
    sellerId: { type: mongoose.Schema.Types.Mixed, default: null },
    sellerName: { type: String, required: true },
    riskScore: { type: Number, min: 0, max: 100, required: true },
    level: { type: String, enum: ["High", "Medium", "Low"], required: true },
    reviewStatus: { type: String, enum: ["Open", "Closed"], default: "Open" },
    actionTaken: { type: String, default: "" },
    reasons: [{ type: String }],
    images: [{ type: String }],
    occurDetails: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FlaggedItem", flaggedItemSchema);