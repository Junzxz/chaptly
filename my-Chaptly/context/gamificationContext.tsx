import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import { useAuth } from './authContext';

type GamificationData = {
  xp: number;
  level: number;
  streak: number;
};

type GamificationContextType = {
  data: GamificationData | null;
  loading: boolean;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export const GamificationProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<GamificationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !user) return;

    const ref = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(ref, (snap) => {
      const d = snap.data();
      if (d) {
        setData({
          xp: d.xp || 0,
          level: d.level || 1,
          streak: d.streak || 0,
        });
      } else {
        setData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [authLoading, user]);

  return (
    <GamificationContext.Provider value={{ data, loading }}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) throw new Error("useGamification must be used within a GamificationProvider");
  return context;
};
