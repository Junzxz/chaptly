import React from 'react';
import { View, Text, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useDailyBook } from '@/context/dailyBookContext';

export default function RecallScreen() {
  const x = useDailyBook();
  const router = useRouter();

  return (
    <View
      className="flex-1 bg-slate-200 px-6"
      style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 50 : 50 }}
    >
      {/* 🔙 Back Button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          marginBottom: 10,
          paddingVertical: 8,
          paddingHorizontal: 12,
          alignSelf: 'flex-start',
        }}
        hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
      >
        <Text className="text-xl text-blue-600">{'\u2190'} Back</Text>
      </TouchableOpacity>

      <Text className="text-3xl font-baloo-bold mb-6 text-center">Today's Recall 💡</Text>

      <View className="bg-gray-100 border border-slate-400  rounded-xl p-4 mb-6">
        <Text className="text-base font-bold mb-2">Question of the day</Text>
        <Text className="text-base mb-2">
          {x.dailyBook?.question ?? 'Generate Prompt'}
        </Text>
        <Text className="text-sm">
          From <Text className="italic">{x.dailyBook?.book}</Text>
        </Text>
      </View>

      <View className='flex mb-10 rounded-3xl border border-slate-400 bg-white'>
        {x.dailyBook?.answers.map((answer, index) => (
          <View className="m-2" key={index}>
            <Text className='text-lg font-normal'>{'\u2022'} {answer.keyPoint}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
