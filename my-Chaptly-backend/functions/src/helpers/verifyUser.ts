import * as admin from "firebase-admin";

export const verifyUser = async (req: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Invalid or missing token");
  }

  // Returns the authHeader as an array with the
  // second element being the idToken
  const idToken = authHeader.split("Bearer ")[1];

  const decodedID = await admin.auth().verifyIdToken(idToken);
  const uid = decodedID.uid;

  return uid;
};
