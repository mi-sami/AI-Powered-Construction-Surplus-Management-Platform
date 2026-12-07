const express = require("express");
const nodemailer = require("nodemailer");
const router = express.Router();
const User = require("../models/user.model");

const Material = require("../models/material.model");
const Project = require("../models/project.model");
const FlaggedItem = require("../models/FlaggedItem");
const Notification = require("../models/Notification");

const indexedTargets = new Set();

const getModelByTarget = (target) => {
  const normalized = target.toLowerCase();
  if (normalized === "users") return User;
  if (normalized === "listings" || normalized === "materials") return Material;
  if (normalized === "orders" || normalized === "projects") return Project;
  if (normalized === "flaggeditems" || normalized === "flagged_items")
    return FlaggedItem;
  if (normalized === "notifications") return Notification;

  if (mongoose.models[target]) return mongoose.models[target];
  const dynamicSchema = new mongoose.Schema(
    { id: { type: String, unique: true } },
    { strict: false, collection: target },
  );
  return mongoose.model(target, dynamicSchema);
};

// সার্চ ও ফিল্টার ফাস্ট রাখার জন্য অটো ইনডেক্সিং
const ensureIndexes = async (Model, target) => {
  if (indexedTargets.has(target)) return;
  indexedTargets.add(target);
  try {
    await Model.collection.createIndex({ status: 1, _id: -1 });
    await Model.collection.createIndex({ category: 1, condition: 1 });
    await Model.collection.createIndex({ pricePerUnit: 1 });
    await Model.collection.createIndex({ location: 1 });
  } catch (err) {
    // ইনডেক্স আগে থেকে থাকলে ইগনোর করবে
  }
};

const getAll = async (target) => {
  const Model = getModelByTarget(target);
  const items = await Model.find({}).sort({ _id: -1 }).lean();
  // প্রতিটি আইটেমে যেন ফ্রন্টএন্ডের জন্য id ফিল্ড থাকে তা নিশ্চিত করা
  return items.map((item) => ({
    ...item,
    id: item.id || String(item._id),
  }));
};

const getPaginated = async (target, options = {}) => {
  const Model = getModelByTarget(target);
  await ensureIndexes(Model, target);

  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.max(1, parseInt(options.limit, 10) || 20);
  const skip = (page - 1) * limit;

  const query = {};

  // শুধু available প্রোডাক্ট ফিল্টার (যদি status পাঠানো হয়)
  if (options.status) {
    query.status = new RegExp(`^${options.status.trim()}$`, "i");
  }

  // সার্চ টেক্সট (title, description, category)
  if (options.search && options.search.trim() !== "") {
    const escaped = options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
    ];
  }

  // Category ফিল্টার
  if (options.category && options.category !== "All") {
    const escapedCat = options.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.category = new RegExp(`^${escapedCat}$`, "i");

  }

  try {
    const existingUser = await User.findOne({ email }).lean();
    if (
      existingUser &&
      (existingUser.isSuspended === true || existingUser.status === "suspended")
    ) {
      return res.status(403).json({
        success: false,
        suspended: true,
        message: "This account has been suspended due to suspicious activity.",
      });
    }

    // ইমেইলের কাঁচা স্ট্রিং কি হিসেবে না রেখে হ্যাশ/টার্গেট কি ব্যবহার করা
    const trackerKey = String(email).trim().toLowerCase();
    const now = Date.now();
    const record = otpRequestTracker.get(trackerKey) || { count: 0, firstTime: now };

    if (now - record.firstTime > 5 * 60 * 1000) {
      record.count = 1;
      record.firstTime = now;
    } else {
      record.count += 1;
    }
    otpRequestTracker.set(trackerKey, record);

    if (record.count >= 4) {
      const actorId = existingUser?.id || (existingUser?._id ? String(existingUser._id) : null);
      evaluateRiskWithAI({
        type: "account",
        title: actorId ? `OTP Burst: User #${String(actorId).slice(-6)}` : "OTP Burst: Unregistered Request",
        sellerId: actorId,
        sellerName: actorId ? `User #${String(actorId).slice(-6)}` : "Guest Request",
        activityContext: {
          event: "Excessive OTP / Verification Requests",
          attemptsIn5Mins: record.count,
        },
      });

      return res.status(429).json({
        success: false,
        message: "Too many OTP requests. Please try again after 5 minutes.",
      });
    }

    const mailOptions = {
      from: `"Surplus Exchange" <${process.env.SMTP_EMAIL}>`,
      to: email,
      subject: "Your Surplus Exchange Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e9d5ff; border-radius: 12px; background-color: #faf8ff;">
          <h2 style="color: #5b21b6; margin-bottom: 8px;">Surplus Exchange</h2>
          <p style="color: #374151; font-size: 14px;">Hello <strong>${name || "User"}</strong>,</p>
          <p style="color: #4b5563; font-size: 14px;">Use the following 6-digit verification code to complete your account registration:</p>
          <div style="margin: 20px 0; padding: 14px; text-align: center; background: linear-gradient(90deg, #5b21b6, #7c3aed); color: #ffffff; font-size: 26px; font-weight: bold; letter-spacing: 8px; border-radius: 8px;">
            ${otp}
          </div>
          <p style="color: #6b7280; font-size: 12px;">This code will expire in <strong>5 minutes</strong>. If you did not request this, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    res
      .status(200)
      .json({ success: true, message: "Verification email sent successfully!" });
  } catch (error) {
    console.error("SMTP Email Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send verification email via SMTP.",
    });
  }
});


  const [items, total] = await Promise.all([
    Model.find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Model.countDocuments(query),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

const create = async (target, data) => {
  const Model = getModelByTarget(target);
  const docData = { ...data, id: data.id || `${Date.now()}` };
  const created = await Model.create(docData);
  const obj = created.toObject();
  return { ...obj, id: obj.id || String(obj._id) };
};

const updateById = async (target, id, data) => {
  const Model = getModelByTarget(target);
  const { _id, ...updateFields } = data;

  const filter = mongoose.Types.ObjectId.isValid(id)
    ? { $or: [{ id: String(id) }, { _id: id }] }
    : { id: String(id) };

  const updated = await Model.findOneAndUpdate(
    filter,
    { $set: updateFields },
    { new: true },
  ).lean();

  if (!updated) return null;
  return { ...updated, id: updated.id || String(updated._id) };
};

const deleteById = async (target, id) => {
  const Model = getModelByTarget(target);
  const filter = mongoose.Types.ObjectId.isValid(id)
    ? { $or: [{ id: String(id) }, { _id: id }] }
    : { id: String(id) };

  return await Model.findOneAndDelete(filter).lean();
};

module.exports = { getAll, getPaginated, create, updateById, deleteById };

