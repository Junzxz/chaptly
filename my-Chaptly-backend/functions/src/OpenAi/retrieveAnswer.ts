import {onCall, HttpsError} from "firebase-functions/v2/https";
import {createEmbeddings, topk} from "../RAG/rag";
import {getAllLearningPoints} from "../helpers/firebaseUtils";
import OpenAI from "openai";
import {openaiKey} from "../RAG/rag";

const getOpenAI = () => new OpenAI({apiKey: openaiKey.value()});

export const askNotes = onCall({secrets: [openaiKey]}, async (request) => {
  try {
    const {question} = request.data;

    if (!request.auth?.uid) {
      throw new HttpsError(
        "unauthenticated",
        "Authentication required.",
      );
    }

    const userId = request.auth.uid;

    if (!question) {
      throw new HttpsError(
        "invalid-argument",
        "Question is required",
      );
    }

    const queryEmbedding = await createEmbeddings(question);
    const learningPoints = await getAllLearningPoints(userId);

    if (learningPoints.length === 0) {
      const response = await getOpenAI().chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content:
              "ROLE: You are an expert learning assistant that will help the " +
              "user answer questions about their personal learning notes " +
              "and concepts they've learned from books.\n" +
              "TASK: Generate an answer to the user's question based on the " +
              "information they have provided about their learning journey. " +
              "If they have no notes, provide a thoughtful answer based on " +
              "general knowledge and encourage them to take notes in the " +
              "future.\n" +
              "CONSTRAINTS:\n" +
              "- If the user has no learning points, generate an answer " +
              "based on general knowledge and encourage them to take notes " +
              "in the future.\n" +
              "- Be conversational and insightful.",
          },
          {
            role: "user",
            content:
              "I have no learning notes yet. Please answer this question " +
              "based on general knowledge and encourage me to take notes in " +
              `the future: "${question}"`,
          },
        ],
      });

      const answer =
        response.choices[0]?.message?.content ||
        "Could not generate an answer.";

      return {
        success: true,
        answer,
        relevantPoints: [] as { content: string; createdAt: string }[],
      };
    } else {
      // Use RAG to find most relevant learning points
      const pointsWithEmbeddings = learningPoints.map((point) => ({
        embedding: point.embedding,
        data: point,
      }));

      const topRelevantPoints = topk(
        queryEmbedding,
        pointsWithEmbeddings,
        5,
      );

      const relevantContent = topRelevantPoints
        .map((item, idx) => `${idx + 1}. ${item.data.content}`)
        .join("\n");

      // Use OpenAI to generate an answer based on the relevant points
      const openai = getOpenAI();
      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content:
              "You are an expert learning assistant that answers questions " +
              "based on the user's personal learning notes and concepts " +
              "they've learned from books. Synthesize the provided notes " +
              "into a coherent, helpful answer that directly addresses " +
              "the user's question. Reference specific points from their " +
              "notes when relevant. Be conversational and insightful.",
          },
          {
            role: "user",
            content:
              "Based on my learning notes below, please answer this " +
              `question: "${question}"\n\nMy relevant learning points:\n` +
              `${relevantContent}\n\nPlease provide a thoughtful answer that ` +
              "synthesizes these points and directly addresses my question.",
          },
        ],
      });

      const answer =
        response.choices[0]?.message?.content ||
        "Could not generate an answer.";

      return {
        success: true,
        answer,
        relevantPoints: topRelevantPoints.map((item) => ({
          content: item.data.content,
          createdAt: item.data.createdAt,
        })),
      };
    }
  } catch (error) {
    console.error("Error in askNotes:", error);
    throw new HttpsError(
      "internal",
      "Failed to retrieve answer",
    );
  }
});
