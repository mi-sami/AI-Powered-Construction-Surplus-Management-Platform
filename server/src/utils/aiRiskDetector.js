const FlaggedItem = require("../models/FlaggedItem");

async function evaluateRiskWithAI({
  type,
  title,
  listingId = null,
  sellerId = null,
  sellerName = "Unknown",
  images = [],
  activityContext,
}) {
  try {
    if (!process.env.ZHIPU_API_KEY) {
      console.warn("ZHIPU_API_KEY is missing in .env");
      return null;
    }

    const safeActorLabel = sellerId ? `User #${String(sellerId).slice(-6)}` : "Anonymous Actor";
    const safeContext = { ...(activityContext || {}) };
    delete safeContext.email;
    delete safeContext.ipAddress;
    delete safeContext.phone;
    delete safeContext.password;
    delete safeContext.nidNo;

    const prompt = `
You are an AI Trust & Safety engine for "SurplusX" (a construction surplus material marketplace in Bangladesh).
Analyze this event using ONLY behavioral/marketplace signals (no PII) and return ONLY a raw JSON object (no markdown, no backticks):

Event Type: ${type}
Target Title: ${title}
Actor Reference: ${safeActorLabel}
Behavioral Details: ${JSON.stringify(safeContext)}

Return JSON strictly in this format:
{
  "shouldFlag": true,
  "riskScore": 82,
  "level": "High",
  "reasons": [
    "Clear short reason 1",
    "Clear short reason 2"
  ]
}
Rules:
- "level" must be strictly "High" (score >= 70), "Medium" (score 40-69), or "Low" (score < 40).
- Only set "shouldFlag": true if there is genuine fraud, price scam, spam, or account vulnerability.
`;

    const response = await fetch("https://api.z.ai/api/paas/v4/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ZHIPU_API_KEY}`,
      },
      body: JSON.stringify({
        model: "glm-4.5-flash",
        messages: [
          { role: "system", content: "Respond strictly with raw valid JSON." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    const data = await response.json();
    const rawText = data?.choices?.[0]?.message?.content || "";
    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const verdict = JSON.parse(jsonMatch[0]);

    if (verdict.shouldFlag && verdict.riskScore >= 40) {
      return await FlaggedItem.create({
        title,
        type,
        listingId,
        sellerId,
        sellerName: sellerName || safeActorLabel,
        riskScore: verdict.riskScore,
        level: verdict.level || (verdict.riskScore >= 70 ? "High" : "Medium"),
        reviewStatus: "Open",
        reasons: verdict.reasons || ["Suspicious activity detected by AI"],
        images,
        occurDetails: JSON.stringify(safeContext),
      });
    }

    return null;
  } catch (error) {
    console.error("AI Risk Evaluation Failed:", error.message);
    return null;
  }
}

module.exports = { evaluateRiskWithAI };