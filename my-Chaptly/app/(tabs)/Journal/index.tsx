import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/authContext';
import { getJournalEntries } from '@/utils/firestore';
import { useFocusEffect } from '@react-navigation/native';

type JournalEntry = {
  id: string;
  date: string;
  content: string;
  title?: string;
  timestamp?: any;
};

export default function JournalList() {
  const router = useRouter();
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const fetchEntries = async () => {
        if (user) {
          setLoading(true);
          const data = await getJournalEntries(user.uid);
          setEntries(data);
          setLoading(false);
        }
      };
      fetchEntries();
    }, [user])
  );

  return (
    <View className="flex-1 bg-slate-200 pt-20">
      <Text className="text-5xl font-bold px-5">Journal 📖</Text>
      <Text className="text-base text-gray-500 mt-1 px-5 pb-5">
        Track your thoughts, moods, and growth over time.
      </Text>

      <View className='flex-1 bg-slate-300 rounded-2xl'>
      {loading ? (
        <ActivityIndicator size="large" color="#000" className="mt-10" />
      ) : entries.length === 0 ? (
        <Text className="mt-6 mx-4 text-gray-600">No journal entries found.</Text>
      ) : (
        <ScrollView className="mt-5">
          {entries.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              onPress={() =>
                router.push({
                  pathname: '/Journal/[date]',
                  params: { date: entry.date },
                })
              }
              className="bg-white rounded-xl p-4 mb-4 mx-4 shadow-black"
            >
              <Text className="text-lg font-bold text-black mb-1">
                {entry.title || 'Untitled Entry'}
              </Text>
              <Text className="text-sm text-gray-500 mb-1">{entry.date}</Text>
              <Text className="text-base text-gray-700">
                {entry.content.length > 100
                  ? entry.content.slice(0, 100) + '...'
                  : entry.content}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      </View>

      <TouchableOpacity
        onPress={() => router.push('/Journal/new')}
        className="absolute bottom-8 right-5 bg-blue-500 w-14 h-14 rounded-full justify-center items-center shadow-lg"
      >
        <Text className="text-white text-3xl leading-7">＋</Text>
      </TouchableOpacity>
    </View>
  );
}
