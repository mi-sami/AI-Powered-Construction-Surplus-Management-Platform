const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function parseDataUrlImage(imageInput) {
  if (!imageInput || typeof imageInput !== "string") return null;

  const match = imageInput.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1],
      data: match[2],
    };
  }

  return null;
}

async function generateGeminiJson({
  model = "gemini-3.5-flash-lite",
  prompt,
  images = [],
  temperature = 0.2,
}) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in backend .env");
  }

  const contents = [];

  for (const img of images) {
    const parsedImg = parseDataUrlImage(img);
    if (parsedImg) {
      contents.push({
        inlineData: {
          mimeType: parsedImg.mimeType,
          data: parsedImg.data,
        },
      });
    }
  }

  contents.push(prompt);

  // পুরোনো 2.5-flash পাঠানো হলেও স্বয়ংক্রিয়ভাবে নতুন মডেলে ম্যাপ হবে
  const resolvedModel =
    !model || model.includes("2.5") ? "gemini-3.5-flash-lite" : model;

  const candidateModels = [
    ...new Set([
      resolvedModel,
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-2.0-flash",
    ]),
  ];

  let lastError = null;

  for (const candidate of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: candidate,
        contents,
        config: {
          temperature,
          responseMimeType: "application/json",
        },
      });

      const rawText = response?.text || "";
      const cleaned = rawText.replace(/```json|```/gi, "").trim();
      return JSON.parse(cleaned);
    } catch (err) {
      lastError = err;
      // শুধু 404 (মডেল নট ফাউন্ড) হলে পরের মডেল ট্রাই করবে
      if (err?.status === 404 || String(err?.message || "").includes("404")) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

module.exports = { generateGeminiJson };