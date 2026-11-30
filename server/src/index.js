const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database");
const repo = require("./repositories/base.repository");
const otpRoutes = require("./routes/otp.routes");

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

app.get("/", (req, res) => {
  res.send("Construction Surplus Platform Server is running!");
});

app.get("/:target", async (req, res) => {
  try {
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