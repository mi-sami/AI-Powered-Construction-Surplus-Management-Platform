const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    address: { type: String },
    type: { type: String, default: "Individual" },
    role: { type: String, default: "user" },
    status: { type: String, default: "pending" }, // "pending" | "active" | "suspended"
    isSuspended: { type: Boolean, default: false },
    warningCount: { type: Number, default: 0 },
    lastWarnedAt: { type: Date, default: null },
    nidNo: { type: String },
    tradeLicenseNo: { type: String },
    avatar: { type: String },
  },
  { timestamps: true, strict: false },
);

module.exports = mongoose.model("User", userSchema);