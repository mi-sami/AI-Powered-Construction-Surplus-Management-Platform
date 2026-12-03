const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database");
const repo = require("./repositories/base.repository");
const otpRoutes = require("./routes/otp.routes");
const dailyCheckUsage = new Map(); // Format: "userId_YYYY-MM-DD" => count
const DAILY_CHECK_LIMIT = 2;
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use("/api/otp", otpRoutes);

// Zhipu AI Recommendation Route
app.post("/api/ai/recommend-matches", async (req, res) => {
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
3. Return ONLY a valid JSON array (no markdown, no backticks, no extra commentary) sorted from highest to lowest score:
[
  {
    "id": "listing_id",
    "aiScore": 94,
    "aiReason": "Concise 1-sentence reason explaining why this listing fits or is a smart alternative."
  }
]
`;

    const response = await fetch(
      "https://api.z.ai/api/paas/v4/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.ZHIPU_API_KEY}`,
        },
        body: JSON.stringify({
          model: "glm-4.5-flash",
          messages: [
            {
              role: "system",
              content:
                "You respond strictly with a raw JSON array. Never use markdown code blocks.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
        }),
      }
    );

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content || "[]";
    const cleanedJson = rawContent.replace(/```json|```/g, "").trim();
    const recommendations = JSON.parse(cleanedJson);

    res.json({ recommendations });
  } catch (error) {
    console.error("Zhipu AI Recommendation Error:", error);
    res.status(500).json({ recommendations: [], fallback: true });
  }
});

// Zhipu AI Product Condition Checking Route
// Zhipu AI Product Condition Checking Route (Auto-Model Discovery + Fallback)

const getTodayUsageKey = (req) => {
  const userIdentifier =
    req.body?.userId ||
    req.query?.userId ||
    req.headers["x-user-id"] ||
    req.ip ||
    "guest";
  const today = new Date().toISOString().split("T")[0]; // e.g., "2026-12-03"
  return `${userIdentifier}_${today}`;
};

app.get("/api/ai/check-limit", (req, res) => {
  const key = getTodayUsageKey(req);
  const used = dailyCheckUsage.get(key) || 0;
  res.json({
    limit: DAILY_CHECK_LIMIT,
    used,
    remaining: Math.max(0, DAILY_CHECK_LIMIT - used),
  });
});

// Zhipu AI Product Condition Checking Route (Daily 2 Checks Limit সহ)
app.post("/api/ai/check-product-condition", async (req, res) => {
  try {
    const usageKey = getTodayUsageKey(req);
    const currentUsage = dailyCheckUsage.get(usageKey) || 0;

    // ১. দৈনিক ২ বারের লিমিট শেষ হয়ে গেলে ব্লক করবে
    if (currentUsage >= DAILY_CHECK_LIMIT) {
      return res.status(429).json({
        limitReached: true,
        remaining: 0,
        message:
          req.body?.language === "bn"
            ? "আপনার আজকের ২ বার AI প্রোডাক্ট চেকিং লিমিট শেষ হয়ে গেছে। আগামীকাল আবার চেষ্টা করুন।"
            : "You have reached your daily limit of 2 AI product checks. Please try again tomorrow.",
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

    if (!process.env.ZHIPU_API_KEY) {
      return res
        .status(500)
        .json({ message: "ZHIPU_API_KEY is missing in backend .env" });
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

Return ONLY a raw JSON object (no markdown, no extra text):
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

    // আপনার API Key-তে অ্যাক্টিভ মডেল অটো-ফেচ করা
    let dynamicModels = [];
    try {
      const modelsRes = await fetch("https://api.z.ai/api/paas/v4/models", {
        headers: { Authorization: `Bearer ${process.env.ZHIPU_API_KEY}` },
      });
      const modelsData = await modelsRes.json();
      if (Array.isArray(modelsData?.data)) {
        const allIds = modelsData.data.map((m) => m.id);
        dynamicModels = allIds.filter((id) => /4\.6v|4\.5v|4v|vision/i.test(id));
      }
    } catch (e) {
      console.warn("Could not fetch models list:", e.message);
    }

    const candidateVisionModels = [
      ...new Set([
        ...dynamicModels,
        "glm-4.6v",
        "glm-4.5v",
        "glm-4.6v-flash",
        "glm-4v-flash",
        "glm-4v-plus",
        "glm-4v",
      ]),
    ];

    const callZhipu = async (modelName, withImage) => {
      const userContent = withImage
        ? [
            { type: "text", text: buildPrompt(1) },
            { type: "image_url", image_url: { url: imageList[0] } },
          ]
        : `${buildPrompt(imageList.length)}\n\nNote: Evaluate based on the provided material hint ("${
            materialHint || "Construction Surplus Material"
          }") and standard construction surplus inspection criteria (${
            imageList.length
          } photo(s) uploaded by user).`;

      const response = await fetch(
        "https://api.z.ai/api/paas/v4/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.ZHIPU_API_KEY}`,
          },
          body: JSON.stringify({
            model: modelName,
            messages: [{ role: "user", content: userContent }],
            temperature: 0.2,
          }),
        }
      );

      return await response.json();
    };

    let data = null;

    for (const modelName of candidateVisionModels) {
      data = await callZhipu(modelName, true);
      if (!data?.error) break;
    }

    if (data?.error) {
      data = await callZhipu("glm-4.5-flash", false);
    }

    if (data?.error) {
      return res.status(502).json({
        message: `Zhipu AI Error: ${data.error.message || JSON.stringify(data.error)}`,
      });
    }

    const rawText = data?.choices?.[0]?.message?.content || "";
    const cleanedText = rawText.replace(/```json|```/gi, "").trim();
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      return res.status(500).json({ message: "AI returned unexpected format" });
    }

    const parsedResult = JSON.parse(jsonMatch[0]);

    // ২. শুধুমাত্র সফলভাবে রেজাল্ট পেলে ইউজারের আজকের কাউন্ট ১ বাড়ানো
    const updatedUsage = currentUsage + 1;
    dailyCheckUsage.set(usageKey, updatedUsage);

    return res.json({
      ...parsedResult,
      remainingChecks: Math.max(0, DAILY_CHECK_LIMIT - updatedUsage),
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

app.get("/:target", async (req, res) => {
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

    // যদি ?page= পাঠানো হয়, তবে ডাটাবেস থেকে ২০টি করে পেজিনেটেড রেজাল্ট দেবে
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

    // বাকি পেজগুলোর জন্য আগের মতোই সব ডেটা দেবে
    const items = await repo.getAll(req.params.target);
    res.send(items);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

app.post("/:target", async (req, res) => {
  try {
    const newItem = await repo.create(req.params.target, req.body);
    res.status(201).send(newItem);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

const handleUpdate = async (req, res) => {
  try {
    const updated = await repo.updateById(
      req.params.target,
      req.params.id,
      req.body
    );
    res.send(updated);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
};
app.patch("/:target/:id", handleUpdate);
app.put("/:target/:id", handleUpdate);

app.delete("/:target/:id", async (req, res) => {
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