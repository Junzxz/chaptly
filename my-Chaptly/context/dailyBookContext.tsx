import { View, Text } from 'react-native'
import { OpenAIResponse, Book } from '@/types/customTypes'
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import React, { createContext, ReactNode, useEffect, useState, useContext } from 'react'

import { useAuth } from './authContext';

type DailyBookContextType = {
  dailyBook: OpenAIResponse | null;
  loading: boolean;
};

const DailyBookContext = createContext<DailyBookContextType | undefined>(
  undefined
);

export const DailyBookProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [dailyBook, setDailyBook] = useState<OpenAIResponse | null>(null);
  const [promptLoading, setPromptLoading] = useState(true);

  /* Subscribe once auth is ready  */
  useEffect(() => {
    if (authLoading || !user) {
      // still waiting for auth OR no user → no listener
      return;
    }

    const ref = doc(db, 'users', user.uid, 'prompt', 'latest');

    const unsubscribe = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setDailyBook(snap.data() as OpenAIResponse);
      } else {
        setDailyBook(null);
      }
      setPromptLoading(false);
    });

    // Clean up when user changes / component unmounts
    return () => unsubscribe();
  }, [authLoading, user]);

  /* Expose combined loading flag */
  const loading = authLoading || promptLoading;

  return (
    <DailyBookContext.Provider value={{ dailyBook, loading }}>
      {children}
    </DailyBookContext.Provider>
  );
}

export const useDailyBook = () => {
  const context = useContext(DailyBookContext);
  if (!context) throw new Error("useDailyBook must be used within a DailyBookProvider");
  return context;
};