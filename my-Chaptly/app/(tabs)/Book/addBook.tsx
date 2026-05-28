
import { View, Text, TextInput, FlatList, Image, TouchableOpacity, Alert } from 'react-native';
import React, { useState } from 'react';
import { searchBooks } from '@/apis/searchBooks';
import { db } from '@/firebaseConfig';
import { setDoc, doc } from 'firebase/firestore';
import { auth } from '@/firebaseConfig';
import { useLocalSearchParams } from 'expo-router';
import { Book } from '@/types/customTypes';
import { SafeAreaView } from 'react-native-safe-area-context';

// Save book to Firestore depending on collection ID (0 = toRead, 1 = read, 2 = completed)
const bookToDatabase = async (book: Book, id: number) => {
  const uid = auth.currentUser?.uid;

  if (!uid) return;

  console.log('Current UID:', uid);

  try {
    const bookData = {
      ...book,
      imageUrl: book.thumbnail ?? '',  // Store imageUrl separately for consistent access
    };

    if (id === 0) {
      await setDoc(doc(db, 'users', uid, 'toReadBooks', book.id), bookData);
    } else if (id === 1) {
      await setDoc(doc(db, 'users', uid, 'readBooks', book.id), bookData);
    } else if (id === 2) {
      await setDoc(doc(db, 'users', uid, 'completedBooks', book.id), bookData);
    } else {
      throw new Error('Invalid collection');
    }

    console.log('Book saved!');
  } catch (error) {
    console.error('Error saving book:', error);
  }
};

// Display confirmation alert
const confirmationAlert = () => {
  Alert.alert('Book added!', '', [{ text: 'Ok' }]);
};

export default function BookSearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>([]);
  const { action } = useLocalSearchParams();
  const x: number = Number(action);

  const handleSearch = async () => {
    const books = await searchBooks(query);
    setResults(books);
  };

  return (
    <SafeAreaView className="p-4">
      <TextInput
        className="border p-2 rounded mb-4"
        placeholder="Search for a book"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
      />

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="flex-row mb-4">
            <TouchableOpacity
              onPress={async () => {
                await bookToDatabase(item, x);
                confirmationAlert();
              }}
            >
              {item.thumbnail && (
                <Image
                  source={{ uri: item.thumbnail }}
                  className="w-16 h-24 mr-2"
                  testID={`book-thumbnail-${item.id}`}
                />
              )}
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="font-bold">{item.title}</Text>
              <Text className="text-sm text-gray-600">{item.authors?.join(', ')}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}