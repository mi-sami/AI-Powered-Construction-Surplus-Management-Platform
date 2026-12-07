const FlaggedItem = require("../models/FlaggedItem");
const { generateGeminiJson } = require("./geminiClient");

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
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is missing in .env");
      return null;
    }

    const safeActorLabel = sellerId
      ? `User #${String(sellerId).slice(-6)}`
      : "Anonymous Actor";

    const safeContext = { ...(activityContext || {}) };
    delete safeContext.email;
    delete safeContext.ipAddress;
    delete safeContext.phone;
    delete safeContext.password;
    delete safeContext.nidNo;

    const prompt = `
You are an AI Trust & Safety engine for "SurplusX" (a construction surplus material marketplace in Bangladesh).
Analyze this event using ONLY behavioral/marketplace signals (no PII) and return ONLY a valid JSON object:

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

    const verdict = await generateGeminiJson({
      model: "gemini-3.5-flash-lite",
      prompt,
      temperature: 0.2,
    });

    if (!verdict || typeof verdict !== "object") return null;

    if (verdict.shouldFlag && Number(verdict.riskScore) >= 40) {
      return await FlaggedItem.create({
        title,
        type,
        listingId,
        sellerId,
        sellerName: sellerName || safeActorLabel,
        riskScore: Number(verdict.riskScore),
        level:
          verdict.level || (Number(verdict.riskScore) >= 70 ? "High" : "Medium"),
        reviewStatus: "Open",
        reasons:
          Array.isArray(verdict.reasons) && verdict.reasons.length > 0
            ? verdict.reasons
            : ["Suspicious activity detected by AI"],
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