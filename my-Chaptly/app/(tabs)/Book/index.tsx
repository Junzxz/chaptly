import { View, Text, TouchableOpacity, ScrollView, Image, SafeAreaView, Platform, StatusBar, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { Book } from '@/types/customTypes';
import {
  getReadBooks,
  deleteReadBook,
  getCompletedBooks,
  deleteCompletedBook,
  getToReadBooks,
  deleteToReadBook
} from '@/utils/firestore';

export default function BookScreen() {
  const router = useRouter();

  const [toReadBooks, setToReadBooks] = useState<Book[]>([]);
  const [readBooks, setReadBooks] = useState<Book[]>([]);
  const [completedBooks, setCompletedBooks] = useState<Book[]>([]);

  const fetchData = async () => {
    setToReadBooks(await getToReadBooks());
    setReadBooks(await getReadBooks());
    setCompletedBooks(await getCompletedBooks());
  };

  useEffect(() => {
    fetchData();
  }, []);

  useFocusEffect(
    //useCallback prevents function from running more than it should
    useCallback(() => {
      fetchData();
    }, [])
  );

  const createConfirmAlert = (onDelete: (id: string) => void, id: string) => {
    Alert.alert('Confirm?', 'Delete selected book', [
      { text: 'Cancel', onPress: () => console.log("Cancelled deletion of books") },
      {
        text: 'Confirm',
        onPress: async () => {
          await onDelete(id);
          await fetchData();
          console.log("Confirmed book deleted");
        }
      }
    ]);
  };

  const renderBookSection = (
    title: string,
    books: Book[],
    onDelete: (id: string) => void,
    addBookAction: number,
  ) => (
    <View className="flex-1 px-2 py-2 m-4 bg-white rounded-3xl">
      <Text className="text-2xl font-baloo-bold">{title}</Text>

      <ScrollView horizontal className="h-48 mt-2 mb-1">
        <TouchableOpacity
          className="w-32 h-48 border rounded-xl border-dashed border-gray-400 justify-center items-center mr-4"
          onPress={() => router.push({ pathname: "/Book/addBook", params: { action: addBookAction } })}
        >
          <Text>Add book</Text>
        </TouchableOpacity>

        {books.map((book, index) => (
          <View key={index} className="mr-4 items-center">
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/Book/details/[bookID]", params: { bookID: book.id } })}
              onLongPress={() => createConfirmAlert(onDelete, book.id)}
              testID={`book-thumbnail-${book.id}`}
            >
              <View className="w-36 items-center">
                <View className="h-48 w-full rounded-xl overflow-hidden shadow-md bg-white">
                  <Image
                    source={{ uri: book?.thumbnail }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
                <Text
                  testID={`book-title-${book.id}`}
                  className="text-sm mt-1 text-center"
                  numberOfLines={2}
                >
                  {book?.title ?? 'Untitled'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        backgroundColor: '#cbd5e1'
      }}
    >
      <StatusBar backgroundColor="#E2E8F0" barStyle="dark-content" />
      <ScrollView>
        <View className="flex-row justify-between items-center px-5 pt-5">
          <Text className="font-baloo-bold text-4xl">My library 📚</Text>
          <TouchableOpacity
            className="bg-blue-500 rounded-lg px-4 py-2"
            onPress={() => router.push("/Book/askNotes")}
          >
            <Text className="text-white font-baloo-bold">Ask my notes</Text>
          </TouchableOpacity>
        </View>
        <View className="flex-1">
          {renderBookSection("To Read!", toReadBooks, deleteToReadBook, 0)}
          {renderBookSection("Currently Reading", readBooks, deleteReadBook, 1)}
          {renderBookSection("Completed", completedBooks, deleteCompletedBook, 2)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}