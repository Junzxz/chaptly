import { getDocs, orderBy, startAt, endAt, collection, deleteDoc, doc, setDoc, addDoc, serverTimestamp, updateDoc, query, where, getDoc } from 'firebase/firestore';
import { auth } from '@/firebaseConfig';
import { db } from '@/firebaseConfig';
import { Book, LearingPoint, PostProps } from '@/types/customTypes';
import { getIdToken } from 'firebase/auth';
import { updateProfile } from 'firebase/auth';
import { format } from 'date-fns'; 

export const saveSelectedTime = async (time: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await setDoc(doc(db, "users", uid), { time: time }, { merge: true });
    console.log("Time updated");
  } catch (error) {
    console.error("Failed to update time: ", error);
  }
};

export const getSelectedTime = async () => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const timeDoc = await getDoc(doc(db, "users", uid));
    return timeDoc.data()?.time;
  } catch (error) {
    console.error("Unable to get time:", error);
  }
};

export const saveFcmToken = async (token: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await setDoc(doc(db, "users", uid), { fcmToken: token, updatedAt: new Date() }, { merge: true });
    console.log("Token saved");
  } catch (error) {
    console.error("Error saving FCM token:", error);
  }
};

// saveJournalEntry (now includes title)
export const saveJournalEntry = async (
  uid: string,
  content: string,
  date: string,
  title: string
) => {
  try {
    const journalRef = collection(db, "users", uid, "journalEntries");
    const docRef = await addDoc(journalRef, {
      content,
      date,
      title,
      timestamp: serverTimestamp(),
    });
    await updateDoc(docRef, { id: docRef.id });
    await incrementXP(uid, 100);
    await updateStreak(uid);
    console.log("Journal entry saved with ID:", docRef.id);
  } catch (err) {
    console.error(" Failed to save journal entry:", err);
  }
};

//  getJournalEntries (includes title)
export const getJournalEntries = async (uid: string) => {
  try {
    const snapshot = await getDocs(collection(db, "users", uid, "journalEntries"));
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        date: data.date,
        content: data.content,
        title: data.title || "",
        timestamp: data.timestamp,
      };
    });
  } catch (error) {
    console.error(" Error fetching journal entries:", error);
    return [];
  }
};

// getJournalEntryByDate (includes title)
export const getJournalEntryByDate = async (uid: string, date: string) => {
  try {
    const q = query(collection(db, "users", uid, "journalEntries"), where("date", "==", date));
    const snapshot = await getDocs(q);
    const matched = snapshot.docs[0];
    if (!matched) return null;
    const data = matched.data();
    return {
      id: matched.id,
      date: data.date,
      content: data.content,
      title: data.title || "",
      timestamp: data.timestamp,
    };
  } catch (error) {
    console.error(" Error fetching entry by date:", error);
    return null;
  }
};

export const deleteJournalEntryByDate = async (uid: string, date: string) => {
  try {
    const q = query(collection(db, "users", uid, "journalEntries"), where("date", "==", date));
    const snapshot = await getDocs(q);
    const target = snapshot.docs[0];
    if (!target) throw new Error("Entry not found");
    await deleteDoc(doc(db, "users", uid, "journalEntries", target.id));
    console.log(" Entry deleted");
  } catch (error) {
    console.error(" Failed to delete entry:", error);
  }
};

// ✅ updateJournalEntryById (can update title)
export const updateJournalEntryById = async (
  uid: string,
  id: string,
  updatedFields: Partial<{ content: string; date: string; title: string }>
) => {
  try {
    const entryRef = doc(db, "users", uid, "journalEntries", id);
    await updateDoc(entryRef, updatedFields);
    console.log("Entry updated:", id);
  } catch (error) {
    console.error("Failed to update entry:", error);
  }
};

// --- Learning Points + Book Features ---
export const addLearningPoints = async (book: Book, point: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const docRef = await addDoc(collection(db, "users", uid, "learning", book.id, "points"), {
      content: point,
      createdAt: serverTimestamp(),
    });
    await updateDoc(docRef, { id: docRef.id });

    await incrementXP(uid, 30); // ✅ Add 30 XP when a learning point is added

    console.log("Point added and XP granted");
  } catch (error) {
    console.error("Failed to add learning point:", error);
  }
};
export const deleteLearningPoint = async (book: Book, learingPoint: LearingPoint) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await deleteDoc(doc(db, "users", uid, "learning", book.id, "points", learingPoint.id));
    console.log("Point deleted");
  } catch (error) {
    console.error("Failed to delete: ", error);
  }
};

export const getLearningPoints = async (book: Book) => {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const allLearningPoints = await getDocs(collection(db, 'users', uid, 'learning', book.id, "points"));
    return allLearningPoints.docs.map((doc) => doc.data()) as LearingPoint[];
  } catch (error) {
    console.log("Fail");
    return [];
  }
};

export const addName = async (name: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await setDoc(doc(db, "users", uid), { displayName: name }, { merge: true });
    console.log("Name updated");
  } catch (error) {
    console.error("Failed to update display name: ", error);
  }
};

export const searchFriendName = async (input: string) => {
  const uid = auth.currentUser?.uid;
  if(!uid) return;

  if(!input) {
    return [];
  }

  const q = query(collection(db,'usernames'), orderBy('username'), startAt(input), endAt(input + '\uf8ff'))
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    uid: doc.data().uid,
    username: doc.id, // use doc.id as username
  }));
}

export const getAllFriendNames = async () => {
  const uid = auth.currentUser?.uid
  if (!uid) return []
  try {
    const snap = await getDocs(collection(db, "users", uid, "friends"))
    const names = snap.docs.map((doc) => doc.data().name); 
    return names as string[]
  } catch (error) {
    console.error("Unable to get friends names: ", error)
    return []
  }
}

export const addFriend = async (friendUid: string, username: string) => {
  const uid = auth.currentUser?.uid
  if (!uid) return

  try {
    await setDoc(doc(db, "users", uid, "friends", friendUid), {
      uid: friendUid,
      name: username,
      timestamp: serverTimestamp()
    })
    console.log("Friend added")
  } catch (error) {
    console.error("Unable to add friend:", error)
  }
}

export const changeName = async (name: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    //Delete current name from unique username list
    const deletingName = await getName()
    await deleteDoc(doc(db, "usernames", deletingName))
    console.log("Name delete from unqiue list")
    //Update names
    if (auth.currentUser == null) {
      return
    }
    await setDoc(doc(db, "users", uid), { displayName: name }, { merge: true });
    await setDoc(doc(db, "usernames", name), {uid: uid, username: name}, {merge: true});
    await updateProfile(auth.currentUser, { displayName: name });
    await auth.currentUser?.reload();
    console.log("Name updated");
  } catch (error) {
    console.error("Failed to update display name: ", error);
  }
};

export const getName = async () => {
  const uid = auth.currentUser?.uid
  if (!uid) return;
  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    const data = userDoc.data();
    return data?.displayName ?? null;
  } catch (error) {
    console.error("Error fetching displayName:", error);
    return null;
  }
}

export const deleteToReadBook = async (bookId: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await deleteDoc(doc(db, "users", uid, "toReadBooks", bookId));
    console.log("Book deleted");
  } catch (error) {
    console.error("Failed to delete book:", error);
  }
};

export const getToReadBooks = async () => {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const querySnapshot = await getDocs(collection(db, "users", uid, "toReadBooks"));
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Book[];
  } catch (error) {
    console.error("Error fetching book titles:", error);
    return [];
  }
};

export const deleteReadBook = async (bookId: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    await deleteDoc(doc(db, "users", uid, "readBooks", bookId));
    console.log("Book deleted");
  } catch (error) {
    console.error("Failed to delete book:", error);
  }
};

export const getReadBooks = async () => {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const querySnapshot = await getDocs(collection(db, "users", uid, "readBooks"));
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Book[];
  } catch (error) {
    console.error("Error fetching book titles:", error);
    return [];
  }
};

export const deleteCompletedBook = async (bookID: string) => {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const token = await getIdToken(user);
    await fetch("https://us-central1-orbital25.cloudfunctions.net/deleteCompletedBook", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bookId: bookID }),
    });
  } catch (error) {
    console.error("Failed to delete book:", error);
  }
};

export const getCompletedBooks = async () => {
  try {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    const querySnapshot = await getDocs(collection(db, "users", uid, "completedBooks"));
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Book[];
  } catch (error) {
    console.error("Error fetching book titles:", error);
    return [];
  }
};

export const incrementXP = async (uid: string, amount: number) => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      console.error("User document not found");
      return;
    }

    const data = userSnap.data();
    const currentXP = data.xp || 0;
    const currentLevel = data.level || 1;

    const xpNeeded = Math.floor(100 * Math.pow(currentLevel, 1.5));
    const newTotalXP = currentXP + amount;

    let newLevel = currentLevel;
    let remainingXP = newTotalXP;

    while (remainingXP >= Math.floor(100 * Math.pow(newLevel, 1.5))) {
      remainingXP -= Math.floor(100 * Math.pow(newLevel, 1.5));
      newLevel++;
    }

    await updateDoc(userRef, {
      xp: remainingXP,
      level: newLevel,
    });

    console.log(`✅ XP updated: +${amount} → XP: ${remainingXP}, Level: ${newLevel}`);
  } catch (error) {
    console.error("Failed to increment XP:", error);
  }
};
export const updateStreak = async (uid: string) => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;

    const data = userSnap.data();
    const currentStreak = data.streak || 0;
    const lastDate = data.lastActiveDate || null;

    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');

    let newStreak = currentStreak;
    let giveBonus = false;

    if (lastDate === today) {
      // Already journaled today → do nothing
      return;
    } else if (lastDate === yesterday) {
      // Continued streak
      newStreak += 1;
    } else {
      // Missed a day → reset streak
      newStreak = 1;
    }

    if (newStreak === 7) {
      await incrementXP(uid, 200); // bonus XP for 7-day streak
    }

    await updateDoc(userRef, {
      streak: newStreak,
      lastActiveDate: today,
    });

    console.log(`Streak updated to ${newStreak}`);
  } catch (err) {
    console.error("Failed to update streak:", err);
  }
};

export const savePostContent = async (post: PostProps) => {
  const uid = auth.currentUser?.uid
  if (!uid) return

  try {
    //Adds to a top level post collection so that all users can access the posts
    const postRef = await addDoc(collection(db, "posts"), {
      ...post,
      currUID: uid
    });

    //Adds the postRef to the current user's collection so if the users want to delete the post we know which post
    await setDoc(doc(db, "users", uid, "posts", postRef.id), {
      postRef: postRef,
      createdAt: new Date()
    })
  } catch (error) {
    console.error("Unable to add: ", error)
  }
}

export const getFriendPostContent = async () => {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];

  try {
    // 1. Get friend UIDs
    const snap = await getDocs(collection(db, "users", uid, "friends"));
    const friendUIDs = snap.docs.map((doc) => doc.data().uid);

    if (friendUIDs.length === 0) return [];

    // 2. Split UIDs into chunks of 10 for Firestore `in` query
    const chunks = chunkArray(friendUIDs, 10);

    // 3. Query /posts where uid is in each chunk
    const queryPromises = chunks.map((batch) => {
      const q = query(collection(db, "posts"), where("currUID", "in", batch));
      return getDocs(q);
    });

    const snapshots = await Promise.all(queryPromises);

    // 4. Flatten results
    const friendPosts = snapshots.flatMap((snap) =>
      snap.docs.map((doc) => doc.data() as PostProps)
    );
    console.log("Retrived friend's posts")
    return friendPosts;
  } catch (error) {
    console.error("Unable to get friends' posts:", error);
    return [];
  }
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}