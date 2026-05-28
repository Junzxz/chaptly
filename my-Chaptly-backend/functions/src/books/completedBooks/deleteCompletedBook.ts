import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import * as bodyParser from "body-parser";
import {verifyUser} from "../../helpers/verifyUser";

export const deleteCompletedBook = functions.https.onRequest((req, res) => {
  // Parse JSON body
  bodyParser.json()(req, res, async () => {
    try {
      const uid = await verifyUser(req);
      const {bookId} = req.body;

      console.log("bookId:", bookId);
      if (!bookId) {
        res.status(400).json({error: "Missing bookId"});
        return;
      }

      await admin
        .firestore()
        .collection("users")
        .doc(uid)
        .collection("completedBooks")
        .doc(bookId)
        .delete();

      res.status(200).json({message: "Book deleted"});
    } catch (error: any) {
      console.error("Failed to delete book:", error);
      res.status(500).json({error: error.message});
    }
  });
});
