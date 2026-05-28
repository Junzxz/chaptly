import React, { useState, useCallback } from 'react';
import { View, Text, Image } from 'react-native';
import { useGamification } from '@/context/gamificationContext';
import { ProgressBar } from 'react-native-paper';
import { getDoc, doc } from 'firebase/firestore';
import { auth, db } from '@/firebaseConfig';
import { useFocusEffect } from '@react-navigation/native'; 

export default function XPCard() {
  const { data, loading } = useGamification();
  const [streak, setStreak] = useState<number | null>(null);

  // Refresh streak every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const fetchStreak = async () => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;

        try {
          const userDoc = await getDoc(doc(db, 'users', uid));
          const data = userDoc.data();
          if (data?.streak !== undefined) {
            setStreak(data.streak);
          }
        } catch (error) {
          console.error('Failed to fetch streak:', error);
        }
      };

      fetchStreak();
    }, [])
  );

  if (loading || !data) return null;

  const { level, xp } = data;
  const xpNeeded = Math.floor(100 * Math.pow(level, 1.5));
  const progress = Math.min(xp / xpNeeded, 1);

  return (
    <View className="bg-white rounded-xl p-4 shadow-2xl flex-row items-center">
      {/* Avatar */}
      <Image
        source={require('@/assets/images/boy-avatar.png')}
        style={{ width: 60, height: 60, borderRadius: 30, marginRight: 12 }}
      />

      {/* XP Info */}
      <View className="flex-1">
        <Text className="text-lg font-bold">Level {level}</Text>
        <ProgressBar
          progress={progress}
          color="#4F46E5"
          style={{ height: 8, borderRadius: 10, marginVertical: 6 }}
        />
        <Text className="text-xs text-gray-500">{xp} / {xpNeeded} XP</Text>
        <Text className="text-sm text-gray-600 mt-1">
          {streak !== null ? `🔥 You're on a ${streak}-day streak!` : 'Loading streak...'}
        </Text>
      </View>
    </View>
  );
}