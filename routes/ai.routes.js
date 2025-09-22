const express = require("express");
const { auth } = require("../middlewares/auth.middleware");
const OpenAI = require("openai");

const aiRouter = express.Router();

// ✅ Init OpenAI client with API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// All AI routes need auth
aiRouter.use(auth);

// 📌 POST: Suggest recipes based on ingredients
aiRouter.post("/suggest", async (req, res) => {
  const { ingredients } = req.body;

  if (!ingredients || !Array.isArray(ingredients)) {
    return res.status(400).json({ error: "ingredients[] is required" });
  }

  try {
    const prompt = `
      You are a recipe assistant. Suggest 3 meal ideas using these ingredients:
      ${ingredients.join(", ")}.
      For each recipe, return:
      - title
      - short description
      - list of ingredients
      - estimated cooking time
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // or "gpt-3.5-turbo"
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500,
    });

    const aiText = response.choices[0].message.content;
    res.status(200).json({ suggestions: aiText });
  } catch (error) {
    console.error("AI error:", error);
    res.status(500).json({ error: "Failed to generate suggestions" });
  }
});

module.exports = { aiRouter };
