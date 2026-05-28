import {OpenAIResponse, LearningPoint} from "../customTypes/customTypes";
import {defineSecret} from "firebase-functions/params";
import OpenAI from "openai";
import {createEmbeddings, topk} from "../RAG/rag";

export const openaiKey = defineSecret("OPENAI_API_KEY");
const getOpenAI = () => new OpenAI({apiKey: openaiKey.value()});

export const callOpenAI = async (
  learningPoints: LearningPoint[],
  bookName: string,
): Promise<OpenAIResponse> => {
  if (learningPoints.length === 0) {
    return {
      book: bookName,
      question: "What is the main idea you remember from this book?",
      answers: [{keyPoint: "No learning points available yet."}],
    };
  }

  try {
    const openai = getOpenAI();

    // Create embeddings for query

    const queryText =
      "Generate an active recall question from my notes for the book \"" +
      bookName +
      "\" focusing on key ideas and relationships.";

    const queryEmbedding = await createEmbeddings(queryText);

    // Use pre-computed embeddings from database
    const pointEmbeddings = learningPoints.map((point) => ({
      embedding: point.embedding,
      data: point.content,
    }));

    // Calculate cosine similarity between query and each point
    const finalPoints = topk(
      queryEmbedding,
      pointEmbeddings,
      3,
    ).map((item) => item.data);
    const finalNotesBlock = finalPoints
      .map((point, index) => `${index + 1}. ${point}`)
      .join("\n");


    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      response_format: {type: "json_object"},
      messages: [
        {
          role: "system",
          content:
              "ROLE: You are an expert learning coach.\n" +
              "TASK: Generate recall questions that test understanding and " +
              "memory of key ideas from the provided notes; avoid trivial " +
              "yes/no questions\n" +
              "CONSTRAINTS:\n" +
              "- Use the provided learning points first.\n" +
              "- Generate engaging and thought-provoking questions that " +
              "encourage deep recall.\n" +
              "- Return valid JSON only in the required schema\n" +
              "- For each key point, include source: note or book or both\n" +
              "OUTPUT FORMAT:\n" +
              "{\"book\": string, \"question\": string, \"answers\": " +
              "[{\"keyPoint\": string, \"source\": \"note\" | \"book\" | " +
              "\"both\"}]}\n" +
              "EXAMPLE OUTPUT:\n" +
              "{\"book\": \"Atomic Habits\", \"question\": \"What " +
              "is the core principle of habit formation according to the " +
              "book?\", \"answers\": [{\"keyPoint\": \"Habits are " +
              "formed through a cue-routine-reward loop.\", \"source\": " +
              "\"both\"}, {\"keyPoint\": \"Small changes can lead " +
              "to significant results over time.\", \"source\": \"note\"}]}",
        },

        {
          role: "user",
          content:
            `CONTEXT:\nBook: ${bookName}\nNotes:\n${finalNotesBlock}\n\n` +
            "Generate exactly one question and 2-3 key points.",
        },
      ],
    });

    const rawContent = response.choices[0]?.message?.content;
    if (!rawContent) {
      throw new Error("OpenAI returned empty content");
    }

    const parsed = JSON.parse(rawContent) as Partial<OpenAIResponse>;
    if (!parsed.question || !Array.isArray(parsed.answers)) {
      throw new Error("Invalid JSON shape returned by OpenAI");
    }

    return {
      book: parsed.book ?? bookName,
      question: parsed.question,
      answers: parsed.answers
        .filter((answer) => typeof answer?.keyPoint === "string")
        .slice(0, 3),
    };
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    throw new Error("Failed to generate recall question.");
  }
};
