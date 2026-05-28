import { useEffect, useState } from "react";
import { auth } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";

export const useEmailAdd = () => {
  const [displayEmailAdd, setEmailAdd] = useState("User");

  useEffect(() => {
    const fetchDisplayName = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setEmailAdd(data.email || "No email");
      } else {
        console.log("No user document found.");
      }
    };

    fetchDisplayName();
  }, []);

  return displayEmailAdd;
};