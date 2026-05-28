import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import {verifyUser} from "../../helpers/verifyUser";
import {Book} from "../../customTypes/customTypes";

export const getCompletedBooks = functions.https.onRequest(async (req, res) => {
  try {
    const uid = await verifyUser(req);
    const snap = await admin.firestore()
      .collection("users")
      .doc(uid)
      .collection("completedBooks")
      .get();

    const books = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Book[];

    res.status(200).json({books});
  } catch (error: any) {
    console.error("Unable to retrive all read books: ", error);
    res.status(500).json({books: [], error: error.message});
  }
});
