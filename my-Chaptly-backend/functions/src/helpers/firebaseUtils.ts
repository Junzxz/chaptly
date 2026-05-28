import * as admin from "firebase-admin";
import {Book, LearningPoint, OpenAIResponse} from "../customTypes/customTypes";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore(); // convenience alias

export const getCompletedBooks = async (uid: string): Promise<Book[]> => {
  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("completedBooks")
    .get();

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Book[];
};

/**
 * Fetch learning-point documents for one specific book.
 * @param {string} uid - The user's ID
 * @param {string} bookId - The ID of the book
 * @return {Promise<LearningPoint[]>} - A list of learning points for the book
 */
export const getLearningPoints = async (
  uid: string,
  bookId: string,
): Promise<LearningPoint[]> => {
  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("learning")
    .doc(bookId)
    .collection("points")
    .get();

  return snap.docs.map((doc) => doc.data()) as LearningPoint[];
};

export const getAllLearningPoints = async (
  uid: string,
): Promise<LearningPoint[]> => {
  const snap = db
    .collection("users")
    .doc(uid)
    .collection("learning");
  const allPoints: LearningPoint[] = [];

  const bookSnaps = await snap.listDocuments();
  for (let i = 0; i < bookSnaps.length; i++) {
    const pointsSnap = await bookSnaps[i].collection("points").get();
    const points = pointsSnap.docs.map((doc) => doc.data()) as LearningPoint[];
    allPoints.push(...points);
  }
  return allPoints;
};


export const savePrompts = async (uid: string, prompt: OpenAIResponse) => {
  await db.collection("users").doc(uid).collection("prompt").doc("latest").set(
    {
      ...prompt,
      // createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    {merge: true}
  );
  console.log("Prompts saved");
};

