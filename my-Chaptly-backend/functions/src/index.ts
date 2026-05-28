import * as dotenv from "dotenv";
if (process.env.FUNCTIONS_EMULATOR === "true") {
  dotenv.config();
}
import {onDocumentCreated} from "firebase-functions/v2/firestore";
import {onSchedule} from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";
import {
  getCompletedBooks,
  getLearningPoints,
  savePrompts,
} from "./helpers/firebaseUtils";
import {LearningPoint, OpenAIResponse} from "./customTypes/customTypes";
import {callOpenAI, openaiKey} from "./OpenAi/recallPrompt";
import {createEmbeddings} from "./RAG/rag";

if (!admin.apps.length) {
  admin.initializeApp();
}

export const dailyJob = onSchedule({
  schedule: "every 1 minutes",
  timeZone: "Asia/Singapore",
  secrets: [openaiKey],
}, async () => {
  const now = new Date();
  const currentTime = now.toLocaleTimeString("en-SG", {
    timeZone: "Asia/Singapore",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  console.log("Checking for users at:", currentTime);
  const usersRef = admin.firestore().collection("users");
  const snapshot = await usersRef.where("time", "==", currentTime).get();

  if (snapshot.empty) {
    console.log("No users need notifications now");

    const testSnapshot = await usersRef.get();
    testSnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`User ID: ${doc.id}, Time: ${data.time}`);
    });
    return;
  }

  for (const doc of snapshot.docs) {
    const user = doc.data();
    const token = user.fcmToken;
    if (!token) {
      console.log("No token");
      continue;
    }

    const readbooks = await getCompletedBooks(doc.id);
    if (readbooks.length === 0) {
      console.log("No books");
      continue;
    }

    const randombook = readbooks[Math.floor(Math.random() * readbooks.length)];
    const points: LearningPoint[] = await getLearningPoints(
      doc.id, randombook.id
    );

    const response: OpenAIResponse = await callOpenAI(
      points, randombook.title
    );
    console.log("New Prompts");
    await savePrompts(doc.id, response);

    const message = {
      token,
      notification: {
        title: "Daily Prompt",
        body: response.question,
      },
      android: {priority: "high" as const},
      apns: {
        payload: {
          aps: {
            alert: {title: "Daily Prompt", body: response.question},
            sound: "default",
          },
        },
      },
    };

    try {
      await admin.messaging().send(message);
      console.log("Sent to:", token);
    } catch (err) {
      console.error("Error sending to", token, err);
    }
  }
});

export const onLearningPointCreate = onDocumentCreated(
  {
    document: "users/{uid}/learning/{bookId}/points/{pointId}",
    secrets: [openaiKey],
  },
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const {uid, bookId, pointId} = event.params;
    const content = data.content as string | undefined;

    if (!content) {
      console.log("Missing content for learning point:",
        {uid, bookId, pointId});
      return;
    }

    const embedding = await createEmbeddings(content);

    await event.data?.ref.update({
      embedding,
      embeddingModel: "text-embedding-3-small",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log("Learning point processed:", {uid, bookId, pointId});
  }
);

// Other callable or HTTP functions
export {deleteCompletedBook} from "./books/completedBooks/deleteCompletedBook";
export {getCompletedBooks} from "./books/completedBooks/getCompletedBooks";
export {askNotes} from "./OpenAi/retrieveAnswer";
// export {analyzeReflection} from "./OpenAi/analyzeReflection";
