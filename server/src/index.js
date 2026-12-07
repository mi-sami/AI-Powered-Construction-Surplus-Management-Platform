const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/database");
const repo = require("./repositories/base.repository");
const otpRoutes = require("./routes/otp.routes");
const Material = require("./models/material.model");
const User = require("./models/user.model");
const checkNotSuspended = require("./middleware/checkSuspended");
const { evaluateRiskWithAI } = require("./utils/aiRiskDetector");
const { sendListingDecisionNotification } = require("./utils/notifyUser");
const { generateGeminiJson } = require("./utils/geminiClient");

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const findUserByAnyId = async (userId) => {
  if (!userId) return null;
  const strId = String(userId).trim();
  const conditions = [{ id: strId }];
  if (mongoose.Types.ObjectId.isValid(strId)) {
    conditions.push({ _id: strId });
  }
  return await User.findOne({ $or: conditions }).lean();
};

const sanitizeImageRefs = (images) => {
  if (!Array.isArray(images)) return [];
  return images
    .filter((img) => typeof img === "string" && img.trim() !== "")
    .map((img) =>
      img.startsWith("data:image") ? "[uploaded_image]" : img.slice(0, 120)
    );
};

const isAdminTarget = (target) => {
  const t = String(target || "").toLowerCase();
  return t === "flaggeditems" || t === "flagged_items";
};

const requireAdminForFlagged = async (req, res, next) => {
  if (!isAdminTarget(req.params.target)) return next();

  const requesterId =
    req.user?.id ||
    req.headers["x-user-id"] ||
    req.query?.adminId ||
    req.body?.adminId;

  const requester = await findUserByAnyId(requesterId);
  const isAdmin =
    requester &&
    (String(requester.role || "").toLowerCase() === "admin" ||
      String(requester.accountType || "").toLowerCase() === "admin");

  if (!isAdmin) {
    return res.status(403).json({
      error: "Forbidden: Admin access required for flagged items.",
    });
  }
  next();
};

const dailyCheckUsage = new Map();
const DAILY_CHECK_LIMIT = 2;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use("/api/otp", otpRoutes);

// POST: Trade License থেকে Email ও License No এক্সট্র্যাক্ট এবং যাচাই করা (Gemini)
app.post("/api/ai/verify-trade-license", async (req, res) => {
  try {
    const { image, enteredEmail, enteredLicenseNo } = req.body;

    if (!image) {
      return res.status(400).json({
        verified: false,
        message: "Trade license image is required for company registration.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        verified: false,
        message: "GEMINI_API_KEY is missing in backend .env",
      });
    }

    const prompt = `You are a KYC document verification assistant in Bangladesh.
Inspect this Trade License document image carefully and extract:
1. "isTradeLicense": true if this looks like a valid Bangladeshi/official Trade License document, false otherwise.
2. "licenseNumber": The Trade License number printed on the document (or null if unreadable).
3. "companyName": The business/organization name on the document (or null).
4. "officialEmail": Any email address printed on the Trade License document (lowercase, or null if no email is present on the document).

Return ONLY a valid JSON object:
{
  "isTradeLicense": true,
  "licenseNumber": "TRAD/DSCC/123456/2025",
  "companyName": "MetroBuild Construction Ltd.",
  "officialEmail": "info@metrobuild.com"
}`;

    const extracted = await generateGeminiJson({
      model: GEMINI_MODEL,
      prompt,
      images: [image],
      temperature: 0.1,
    });

    if (!extracted || typeof extracted !== "object") {
      return res.status(422).json({
        verified: false,
        message:
          "Could not read Trade License clearly. Please upload a clearer photo.",
      });
    }

    if (!extracted.isTradeLicense) {
      return res.status(400).json({
        verified: false,
        message: "Uploaded document does not appear to be a valid Trade License.",
      });
    }

    const normalizedEnteredEmail = String(enteredEmail || "")
      .trim()
      .toLowerCase();
    const normalizedDocEmail = extracted.officialEmail
      ? String(extracted.officialEmail).trim().toLowerCase()
      : null;

    if (
      normalizedDocEmail &&
      normalizedEnteredEmail &&
      normalizedEnteredEmail !== normalizedDocEmail
    ) {
      return res.status(400).json({
        verified: false,
        emailMismatch: true,
        extractedEmail: normalizedDocEmail,
        message: `Email mismatch! Company accounts must register and receive OTP using the email listed on the Trade License (${normalizedDocEmail}).`,
      });
    }

    if (
      enteredLicenseNo &&
      extracted.licenseNumber &&
      !String(extracted.licenseNumber)
        .replace(/\s+/g, "")
        .toLowerCase()
        .includes(String(enteredLicenseNo).replace(/\s+/g, "").toLowerCase())
    ) {
      return res.status(400).json({
        verified: false,
        message: "Trade License number does not match the uploaded document.",
      });
    }

    return res.json({
      verified: true,
      hasEmailOnDoc: Boolean(normalizedDocEmail),
      extractedEmail: normalizedDocEmail,
      extractedData: {
        licenseNumber: extracted.licenseNumber,
        companyName: extracted.companyName,
        officialEmail: normalizedDocEmail,
      },
      message: normalizedDocEmail
        ? `Trade License verified! Official email (${normalizedDocEmail}) matched.`
        : "Trade License verified (no email printed on document; queued for Admin KYC review).",
    });
  } catch (error) {
    console.error("Trade License Verification Error:", error);
    return res.status(500).json({
      verified: false,
      message: "Failed to verify Trade License document.",
    });
  }
});

// Gemini AI Recommendation Route
app.post("/api/ai/recommend-matches", checkNotSuspended, async (req, res) => {
  try {
    const { requirements, listings } = req.body;

    if (!Array.isArray(listings) || listings.length === 0) {
      return res.json({ recommendations: [] });
    }

    const compactListings = listings.slice(0, 20).map((item) => ({
      id: item.id || item._id,
      title: item.title,
      category: item.category,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      pricePerUnit: item.pricePerUnit,
      brand: item.brand,
      location: item.location,
      condition: item.condition,
    }));

    const prompt = `
You are an expert construction surplus material recommendation engine in Bangladesh.
Buyer Requirement: ${JSON.stringify(requirements)}
Available Marketplace Listings: ${JSON.stringify(compactListings)}

Instructions:
1. Analyze how well each listing matches the buyer's requirement (consider semantic similarity in specification/description, quantity sufficiency, price within budget, brand preference, and nearby Dhaka/Bangladesh locations).
2. Even if an exact keyword doesn't match, recognize smart alternatives (e.g., Grade A vs 1st class, nearby areas like Mirpur & Uttara).
3. Return ONLY a valid JSON array sorted from highest to lowest score:
[
  {
    "id": "listing_id",
    "aiScore": 94,
    "aiReason": "Concise 1-sentence reason explaining why this listing fits or is a smart alternative."
  }
]
`;

    const parsed = await generateGeminiJson({
      model: GEMINI_MODEL,
      prompt,
      temperature: 0.2,
    });

    const recommendations = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.recommendations)
      ? parsed.recommendations
      : [];

    res.json({ recommendations });
  } catch (error) {
    console.error("Gemini AI Recommendation Error:", error);
    res.status(500).json({ recommendations: [], fallback: true });
  }
});

const getUserRateRecord = (req) => {
  const rawUserId =
    req.body?.userId || req.query?.userId || req.headers["x-user-id"];

  const userKey =
    rawUserId && String(rawUserId).trim() !== ""
      ? `user_${String(rawUserId).trim()}`
      : `ip_${req.ip || "guest"}`;

  const now = Date.now();
  const existing = dailyCheckUsage.get(userKey);

  if (!existing || now > existing.resetAt) {
    dailyCheckUsage.delete(userKey);
    return {
      userKey,
      count: 0,
      resetAt: now + TWENTY_FOUR_HOURS_MS,
    };
  }

  return {
    userKey,
    count: existing.count,
    resetAt: existing.resetAt,
  };
};

app.get("/api/ai/check-limit", (req, res) => {
  const { count, resetAt } = getUserRateRecord(req);
  res.json({
    limit: DAILY_CHECK_LIMIT,
    used: count,
    remaining: Math.max(0, DAILY_CHECK_LIMIT - count),
    resetAt,
  });
});

// POST: Gemini AI Product Condition Checking (Per User 2 Checks / 24h)
app.post("/api/ai/check-product-condition", checkNotSuspended, async (req, res) => {
  try {
    const { userKey, count: currentUsage, resetAt } = getUserRateRecord(req);

    if (currentUsage >= DAILY_CHECK_LIMIT) {
      const remainingHours = Math.max(
        1,
        Math.ceil((resetAt - Date.now()) / (1000 * 60 * 60))
      );
      return res.status(429).json({
        limitReached: true,
        remaining: 0,
        resetAt,
        message:
          req.body?.language === "bn"
            ? `আপনার অ্যাকাউন্টের ২৪ ঘণ্টার ২ বার লিমিট শেষ হয়ে গেছে। প্রায় ${remainingHours} ঘণ্টা পর আবার চেষ্টা করুন।`
            : `You have reached your 24-hour limit of 2 AI checks for your account. Try again in ~${remainingHours} hour(s).`,
      });
    }

    const { images, image, materialHint, language } = req.body;
    const imageList =
      Array.isArray(images) && images.length > 0
        ? images
        : image
        ? [image]
        : [];

    if (imageList.length === 0) {
      return res.status(400).json({ message: "At least one image is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ message: "GEMINI_API_KEY is missing in backend .env" });
    }

    const isBangla = language === "bn";

    const buildPrompt = (count) => `You are an expert construction material quality inspector.
Analyze the uploaded ${count > 1 ? `${count} images` : "image"}${
      materialHint ? ` (Material hint: ${materialHint})` : ""
    } and determine the physical condition of the product.
Classify the "condition" strictly into one of these exact English strings:
- "Unused / Brand New"
- "New Likely (Open Box / Surplus)"
- "Slightly Used"
- "Heavily Used"
- "Damaged / Scrap"

${
  isBangla
    ? 'Write "detectedItem", "description", and "visualIndicators" in clear Bengali (বাংলা), while keeping "condition" strictly as one of the 5 English strings above.'
    : 'Write all text fields in clear English.'
}

Return ONLY a valid JSON object:
{
  "detectedItem": "Name of the construction material",
  "condition": "One of the 5 labels above",
  "confidence": 88,
  "description": "2-3 clear sentences explaining WHY you classified it this way (mention packaging, surface cleanliness, rust, mortar/cement stains, scratches, or edge wear).",
  "visualIndicators": [
    "Observation 1",
    "Observation 2",
    "Observation 3"
  ]
}`;

    const parsedResult = await generateGeminiJson({
      model: GEMINI_MODEL,
      prompt: buildPrompt(imageList.length),
      images: imageList.slice(0, 2),
      temperature: 0.2,
    });

    if (!parsedResult || typeof parsedResult !== "object") {
      return res.status(500).json({ message: "AI returned unexpected format" });
    }

    const updatedUsage = currentUsage + 1;
    dailyCheckUsage.set(userKey, {
      count: updatedUsage,
      resetAt,
    });

    return res.json({
      ...parsedResult,
      remainingChecks: Math.max(0, DAILY_CHECK_LIMIT - updatedUsage),
      resetAt,
    });
  } catch (error) {
    console.error("AI Product Check Error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to analyze product images" });
  }
});

app.get("/", (req, res) => {
  res.send("Construction Surplus Platform Server is running!");
});

// Dynamic GET /:target (flaggedItems-এ Admin Guard প্রযোজ্য)
app.get("/:target", requireAdminForFlagged, async (req, res) => {
  try {
    const {
      page,
      limit,
      status,
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      condition,
      location,
      neededBy,
    } = req.query;

    if (page) {
      const result = await repo.getPaginated(req.params.target, {
        page,
        limit,
        status,
        search,
        category,
        brand,
        minPrice,
        maxPrice,
        condition,
        location,
        neededBy,
      });
      return res.send(result);
    }

    const items = await repo.getAll(req.params.target);
    res.send(items);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

// Dynamic POST /:target
app.post("/:target", checkNotSuspended, async (req, res) => {
  try {
    const target = req.params.target.toLowerCase();

    if ((target === "listings" || target === "materials") && !req.body.status) {
      req.body.status = "pending";
    }

    const newItem = await repo.create(req.params.target, req.body);

    if (target === "listings" || target === "materials") {
      const {
        title,
        category,
        pricePerUnit,
        price,
        quantity,
        unit,
        images,
        sellerId,
      } = req.body;
      const itemPrice = Number(pricePerUnit || price || 0);
      const sellerLookupId = sellerId || newItem?.sellerId;

      if (sellerLookupId) {
        const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000);
        const recentCount = await Material.countDocuments({
          sellerId: String(sellerLookupId),
          createdAt: { $gte: tenMinsAgo },
        });

        const sameCatItems = await Material.find({
          category,
          _id: { $ne: newItem._id },
        })
          .select("pricePerUnit price")
          .limit(20)
          .lean();

        const avgPrice =
          sameCatItems.length > 0
            ? sameCatItems.reduce(
                (sum, i) => sum + Number(i.pricePerUnit || i.price || 0),
                0
              ) / sameCatItems.length
            : itemPrice;

        const duplicateImg =
          Array.isArray(images) && images.length > 0
            ? await Material.findOne({
                _id: { $ne: newItem._id },
                images: { $in: images },
              })
                .select("_id")
                .lean()
            : null;

        const priceDiffPercent =
          avgPrice > 0 && itemPrice > 0
            ? Math.round(((avgPrice - itemPrice) / avgPrice) * 100)
            : 0;

        const isSpam = recentCount > 3;
        const isTooCheap = priceDiffPercent >= 50;
        const hasDupImg = Boolean(duplicateImg);

        if (isSpam || isTooCheap || hasDupImg) {
          const seller = await findUserByAnyId(sellerLookupId);
          const actorId = seller?.id || String(sellerLookupId);
          evaluateRiskWithAI({
            type: "listing",
            title: `${title || "Listing"}${quantity ? `, ${quantity} ${unit || ""}` : ""}`,
            listingId: newItem._id,
            sellerId: actorId,
            sellerName: `User #${String(actorId).slice(-6)}`,
            images: sanitizeImageRefs(images),
            activityContext: {
              event: "Suspicious Listing Creation",
              priceDiffPercent,
              postsIn10Mins: recentCount,
              samePhotoUsedBefore: hasDupImg,
            },
          });
        }
      }
    }

    res.status(201).send(newItem);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

// Dynamic PATCH / PUT /:target/:id
const handleUpdate = async (req, res) => {
  try {
    const target = req.params.target.toLowerCase();
    const updated = await repo.updateById(
      req.params.target,
      req.params.id,
      req.body
    );

    if (!updated) {
      return res.status(404).send({ error: "Record not found" });
    }

    if (
      (target === "listings" || target === "materials") &&
      req.body?.status &&
      updated?.sellerId
    ) {
      const normalizedStatus = String(req.body.status).toLowerCase();
      if (
        normalizedStatus === "available" ||
        normalizedStatus === "approved" ||
        normalizedStatus === "active" ||
        normalizedStatus === "rejected"
      ) {
        const decision =
          normalizedStatus === "rejected" ? "rejected" : "approved";
        const listingTitle = updated.title || "Advertisement";
        const listingRefId = String(updated.id || updated._id);
        const notifTitle =
          decision === "approved"
            ? "Advertisement Approved"
            : "Advertisement Rejected";
        const notifMessage =
          decision === "approved"
            ? `Your advertisement "${listingTitle}" has been approved by Admin and is now live.`
            : `Your advertisement "${listingTitle}" was rejected by Admin.${
                req.body?.rejectReason ? ` Reason: ${req.body.rejectReason}` : ""
              }`;

        await repo.create("notifications", {
          id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          userId: String(updated.sellerId),
          title: notifTitle,
          message: notifMessage,
          type: decision === "approved" ? "listing_approved" : "listing_rejected",
          listingId: listingRefId,
          isRead: false,
          createdAt: new Date().toISOString(),
        });

        const seller = await findUserByAnyId(updated.sellerId);
        if (seller) {
          await sendListingDecisionNotification({
            user: seller,
            listingTitle,
            listingId: listingRefId,
            decision,
            rejectReason: req.body?.rejectReason || "",
          });
        }
      }
    }

    if (
      target === "orders" &&
      req.body?.status === "cancelled" &&
      updated?.buyerId
    ) {
      const buyer = await findUserByAnyId(updated.buyerId);
      const actorId = buyer?.id || String(updated.buyerId);
      evaluateRiskWithAI({
        type: "account",
        title: `Order Cancelled (User #${String(actorId).slice(-6)})`,
        sellerId: actorId,
        sellerName: `User #${String(actorId).slice(-6)}`,
        activityContext: {
          event: "Order Cancellation",
          orderRef: String(req.params.id).slice(-6),
        },
      });
    }

    if (
      (target === "listings" || target === "materials") &&
      (req.body?.quantity !== undefined || req.body?.pricePerUnit !== undefined) &&
      updated?.sellerId
    ) {
      const seller = await findUserByAnyId(updated.sellerId);
      const actorId = seller?.id || String(updated.sellerId);
      const safeChanges = {};
      if (req.body?.quantity !== undefined) safeChanges.quantity = req.body.quantity;
      if (req.body?.pricePerUnit !== undefined)
        safeChanges.pricePerUnit = req.body.pricePerUnit;

      evaluateRiskWithAI({
        type: "listing",
        title: `${updated.title || "Listing"}`,
        listingId: updated._id,
        sellerId: actorId,
        sellerName: `User #${String(actorId).slice(-6)}`,
        images: sanitizeImageRefs(updated.images),
        activityContext: {
          event: "Listing Quantity or Price Updated",
          changes: safeChanges,
        },
      });
    }

    res.send(updated);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
};
app.patch("/:target/:id", requireAdminForFlagged, handleUpdate);
app.put("/:target/:id", requireAdminForFlagged, handleUpdate);

app.delete("/:target/:id", requireAdminForFlagged, async (req, res) => {
  try {
    const deleted = await repo.deleteById(req.params.target, req.params.id);
    res.send(deleted);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
});