import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebaseConfig";

export const useDisplayName = () => {
  const [displayName, setDisplayName] = useState("User");

  useEffect(() => {
    const user = getAuth().currentUser;
    if (!user) {
      console.log("No name")
      return;
    }
    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setDisplayName(docSnap.data().displayName || "User");
      } else {
        console.log("No user document found.");
      }
    });

    return () => unsubscribe(); // Cleanup on unmount
  }, []);

  return displayName;
};