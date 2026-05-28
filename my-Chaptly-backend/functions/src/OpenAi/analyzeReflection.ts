import * as functions from "firebase-functions";
import * as dotenv from "dotenv";
import {OpenAI} from "openai";

// Load .env only in emulator to avoid secret/env overlap during deploy
if (process.env.FUNCTIONS_EMULATOR === "true") {
  dotenv.config();
}

// Initialize OpenAI with your API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Firebase HTTPS Function
export const analyzeReflection = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).send("Method Not Allowed");
    return;
  }

  const {reflectionText} = req.body;

  if (!reflectionText) {
    res.status(400).json({error: "Missing input"});
    return;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      temperature: 0.7,
      messages: [
        {
          role: "user",
          content: `This is a journal entry: "${reflectionText}". 
          Recommend 3 helpful books (title and author only) 
          in JSON array format like 
          [{ "title": "...", "author": "..." }]`,
        },
      ],
    });

    const result = completion.choices[0]?.message?.content;

    res.status(200).json({result});
  } catch (error) {
    console.error("OpenAI error:", error);
    res.status(500).json({error: "Failed to analyze reflection"});
  }
});
