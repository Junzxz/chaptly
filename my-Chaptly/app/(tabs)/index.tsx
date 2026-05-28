import React, { useState, useCallback } from 'react';
import { Text, View, TouchableOpacity, Image, Platform, StatusBar} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import messaging from '@react-native-firebase/messaging';
import { useRouter, useFocusEffect } from 'expo-router';
import { useNotification } from '../PushNotification/notif';
import { useDisplayName } from '@/hooks/useDisplayName';
import { useDailyBook } from '@/context/dailyBookContext';
import { getReadBooks } from '@/utils/firestore';
import { Book } from '@/types/customTypes';
import { LinearGradient } from 'expo-linear-gradient';
import XPCard from '@/components/XPCard';

export default function Index() {
  const router = useRouter();
  const displayName = useDisplayName();
  const recall = useDailyBook();
  const [readBooks, setReadBooks] = useState<Book[]>([]);

  // Setup notifications
  React.useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);
    });

    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Background message handled:', remoteMessage);
    });

    return unsubscribe;
  }, []);
  useNotification();

  // Fetch "currently reading" books every time screen is focused
  useFocusEffect(
    useCallback(() => {
      const fetchBooks = async () => {
        const books = await getReadBooks();
        setReadBooks(books);
      };
      fetchBooks();
    }, [])
  );

  return (
    <SafeAreaView
      style={{
        flex: 1,
        flexDirection: 'column',
        //backgroundColor: '#94a3b8'
        backgroundColor: "#cbd5e1"
      }}
    >
      <StatusBar
        //backgroundColor="#cbd5e1" // slate-300
        backgroundColor="#94a3b8"
        barStyle="dark-content"   // or "light-content" if background is dark
      />
      <View className='flex-1'>
        {/* Header + XP */}
        <View className="flex-[0.3] justify-end px-5 py-7">
          <Text className="text-4xl text-black font-baloo-bold mb-5">
            Hello, {displayName}!{"\n"}
            Welcome Back!
          </Text>
          <XPCard />
        </View>

        {/* Books you're reading */}
        <View className="flex-[0.35] px-5 gap-3 justify-center">
          <Text className="text-3xl font-baloo-bold mb-2">Books you're reading:</Text>
          <View className="flex-row flex-1 gap-2">
            {readBooks.length === 0 ? (
              <View className="min-h-[100px] bg-white rounded-xl p-2 flex-1 items-center justify-center shadow-sm">
                <Text className="text-gray-400">No books read yet</Text>
              </View>
            ) : (
              readBooks.slice(0, 2).map((book, index) => (
                <View
                  key={book.id || index}
                  className="min-h-[100px] bg-white rounded-xl p-2 flex-1 items-center justify-center shadow-sm"
                >
                  {book.imageUrl ? (
                    <Image
                      source={{ uri: book.imageUrl }}
                      style={{ width: 100, height: 130, resizeMode: 'contain', borderRadius: 8 }}
                    />
                  ) : (
                    <Text className="text-sm text-center">{book.title}</Text>
                  )}
                </View>
              ))
            )}
          </View>
        </View>

        {/* Today's Recall */}
        <View className="flex-[0.35] px-5 py-5">
          <Text className="text-3xl font-baloo-bold mb-1">Today's Recall</Text>
          <TouchableOpacity
            className="flex-1 rounded-xl p-4 justify-center bg-white"
            onPress={() => router.push('/Recall')}
          >
            <Text className="text-lg font-semibold mb-1">
              {recall.dailyBook?.question || 'No questions'}
            </Text>
            <Text className="italic text-sm text-gray-600">
              {recall.dailyBook?.book || 'Add books to get prompts!'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

    </SafeAreaView>
  );
}