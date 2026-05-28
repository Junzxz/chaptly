
import {defineSecret} from "firebase-functions/params";
import OpenAI from "openai";

export const openaiKey = defineSecret("OPENAI_API_KEY");
const getOpenAI = () => new OpenAI({apiKey: openaiKey.value()});

export const createEmbeddings = async (text: string) => {
  try {
    const openai = getOpenAI();
    const res = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
      encoding_format: "float",
    });

    return res.data[0].embedding;
  } catch (error) {
    console.error("Unable to encode:" + error);
    throw new Error("Failed to create embeddings");
  }
};


export const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must be of the same length");
  }

  const dotProduct = vecA.reduce((sum, a, idx) => sum + a * vecB[idx], 0);
  const squareA = vecA.reduce((sum, a) => sum + (a*a), 0);
  const squareB = vecB.reduce((sum, a) => sum + (a*a), 0);

  return dotProduct/(Math.sqrt(squareA)*Math.sqrt(squareB));
};

export const topk = (
  q: number[],
  candidates: { embedding: number[]; data: any }[],
  k: number,
) => {
  const scoredCandidates = candidates.map((candidate) => ({
    ...candidate,
    score: cosineSimilarity(q, candidate.embedding),
  }));

  scoredCandidates.sort((a, b) => b.score - a.score);

  return scoredCandidates.slice(0, Math.min(k, scoredCandidates.length));
};
