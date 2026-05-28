import { Image, ScrollView, Text, View, Modal, TouchableOpacity, Button, TextInput } from 'react-native'
import React, { useState, useEffect, use } from 'react';
import { searchSingleBook } from '@/apis/searchBooks';
import { Book, LearingPoint } from '@/types/customTypes';
import { useLocalSearchParams } from 'expo-router'
import { addLearningPoints, deleteLearningPoint, getLearningPoints } from '@/utils/firestore';
import Entypo from '@expo/vector-icons/Entypo';


const htmlToPlainText = (html: string) => {
  return html
    .replace(/<br\s*\/?>/gi, '\n')          
    .replace(/<\/?[^>]+(>|$)/g, '')         
    .trim();
};

export function BookDescription({ description }: { description: string }) {
  const [isToggled, setToggle] = useState(false);

  return (
    <View className='p-2'>
      {!isToggled ? (
        <>
          <Text numberOfLines={5} className='leading-snug'>{description}</Text>
          <TouchableOpacity className='p-1' onPress={() => setToggle(!isToggled)}>
            <Text className='font-light'>Read More</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <ScrollView className='h-auto'>
            <Text className='leading-snug'>{description}</Text>
          </ScrollView>
          <TouchableOpacity className='p-1' onPress={() => setToggle(!isToggled)}>
              <Text className='font-light'>Read Less</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  )
}

export default function BookPage() {

  const { bookID } = useLocalSearchParams();  
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false)
  const [learningPoint, setLearningPoint] = useState('')
  const [allLearningPoints, setAllLearningPoints] = useState<LearingPoint[]>([])

  useEffect(() => {
    if (typeof bookID === 'string') {
      const fetchBook = async () => {
        try {
          const result = await searchSingleBook(bookID);
          setBook(result);
        } catch (err) {
          console.error('Failed to fetch book:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchBook();
    }
  }, [bookID]);

  useEffect(() => {
    if (book) {
      fetchLearningPoints();
    }
  }, [book]);

  const fetchLearningPoints = async () => {
    if (book){
      const p = await getLearningPoints(book);
      setAllLearningPoints(p)
      console.log(p)
    }
  }

  return (
    <View className="px-5 py-7 flex-1 bg-slate-200">
      <ScrollView className="flex-1">
        {/* Book title and image */}
        <View className="justify-center items-center mt-10">
          <Image
            source={{ uri: book?.thumbnail }}
            className="w-40 h-64 border-b border-2"
          />
          <Text className="text-2xl font-baloo-bold mt-4">{book?.title}</Text>
          <Text className="font-baloo italic">{book?.authors}</Text>
        </View>

        {/* Scrollable Description with fixed height */}
        <View className='mt-10'>
          <Text className="text-2xl font-baloo-bold py-2">What is it about?</Text>
          <View className="rounded overflow-hidden">
            <ScrollView className='bg-white rounded-2xl'>
              <BookDescription
                description={book?.description ? htmlToPlainText(book.description) : ''}
              />
            </ScrollView>
          </View>
        </View>

        {/* Prompts section */}
        <View className="flex-row justify-between  items-center mt-4 rounded">
          <Text className="text-2xl font-baloo-bold">Learning Points</Text>
          <TouchableOpacity onPress={() => setModalVisible(!modalVisible)}>
            <Text className='font-medium text-xl color-blue-500'>Add</Text>  
          </TouchableOpacity>
        </View>
        <View className='mt-5'>
          {allLearningPoints.length === 0 ? (
            <View className='items-center mt-20 flex-1'>
              <Text className='font-semibold color-black text-xl italic'>No Learning Points</Text>
            </View>
          ) : (
            allLearningPoints.map((point, index) => (
            <View
              key={index}
              className="flex-row justify-between bg-blue-200 border-gray-700 rounded-xl px-4 py-2 mb-2 shadow-xl"
            >
              <Text className="text-base text-gray-800">{point.content}</Text>
              <TouchableOpacity onPress={() => {
                book && deleteLearningPoint(book, point)
                fetchLearningPoints();
                }}>
                <Entypo name="circle-with-minus" size={24} color="black" />
              </TouchableOpacity>
            </View>
            ))
          )}
          </View>

        {/* Pop-up Learning entries */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
        >
          <View className="flex-1 justify-center items-center bg-black/40">
            <View className=' bg-white w-11/12  rounded-xl p-3'>
              <Text className="text-2xl font-bold mt-2">Learning Point</Text>
              <TextInput
                placeholder='Key in point'
                className="border border-black rounded-xl px-4 py-3 mb-6 text-base mt-2"
                onChangeText={setLearningPoint}
                value={learningPoint}
  
              />
              <View className='flex-row justify-between'>
                <TouchableOpacity onPress={async () => {
                  setModalVisible(false);
                  if (book) {
                    await addLearningPoints(book, learningPoint);
                    await fetchLearningPoints();
                  }
                  setLearningPoint('')
                }}>
                  <Text className='text-xl '>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={async () =>{
                  setModalVisible(false)
                }}>
                  <Text className='text-xl color-blue-500'>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </View>
  )
}