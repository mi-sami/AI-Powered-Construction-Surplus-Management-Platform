const mongoose = require("mongoose");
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

  // Brand ফিল্টার
  if (options.brand && options.brand.trim() !== "") {
    const escapedBrand = options.brand.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.brand = new RegExp(escapedBrand, "i");
  }

  // Condition ফিল্টার
  if (options.condition && options.condition !== "Any" && options.condition !== "All") {
    const escapedCond = options.condition.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.condition = new RegExp(`^${escapedCond}$`, "i");
  }

  // Location ফিল্টার
  if (options.location && options.location.trim() !== "") {
    const escapedLoc = options.location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.location = new RegExp(escapedLoc, "i");
  }

  // Min & Max Price ফিল্টার
  if (options.minPrice !== "" && options.minPrice !== undefined) {
    query.pricePerUnit = { ...query.pricePerUnit, $gte: Number(options.minPrice) };
  }
  if (options.maxPrice !== "" && options.maxPrice !== undefined) {
    query.pricePerUnit = { ...query.pricePerUnit, $lte: Number(options.maxPrice) };
  }

  // Needed By তারিখ ফিল্টার (availableFrom <= neededBy অথবা availableFrom নেই)
  if (options.neededBy && options.neededBy.trim() !== "") {
    query.$and = [
      ...(query.$and || []),
      {
        $or: [
          { availableFrom: { $exists: false } },
          { availableFrom: "" },
          { availableFrom: null },
          { availableFrom: { $lte: options.neededBy } },
        ],
      },
    ];
  }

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