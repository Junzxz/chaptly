import { View, Text, TextInput, Button, TouchableOpacity, Platform, StatusBar } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getName, savePostContent } from '@/utils/firestore';
import { router } from 'expo-router';
import { PostProps } from '@/types/customTypes';

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const saveContent = async () => {
    const name = await getName();
    const newPost: PostProps = {
      username: name,
      title,
      content,
      timeStamp: new Date().toISOString(),
    };
    await savePostContent(newPost);
    setTitle('');
    setContent('');
    console.log('Post saved');
    router.back();
  };

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}
    >
      {/* 🔙 Back Button */}
      <TouchableOpacity onPress={() => router.back()} className="ml-4 mt-4">
        <Text className="text-blue-600 text-lg">← Back</Text>
      </TouchableOpacity>

      <View className="flex-1 px-5 pt-2 justify-between">
        <View>
          <Text className="text-4xl font-bold mb-6">Create Post</Text>

          <Text className="mb-2 text-base">Title of Post</Text>
          <TextInput
            placeholder="What is the title?"
            onChangeText={setTitle}
            value={title}
            className="border border-gray-300 rounded-xl px-4 py-3 mb-5 text-base"
          />

          <Text className="mb-2 text-base">Content</Text>
          <TextInput
            multiline
            placeholder="Content"
            onChangeText={setContent}
            value={content}
            className="border border-gray-300 rounded-xl px-4 py-3 mb-5 h-40"
            style={{ textAlignVertical: 'top' }}
          />
        </View>

        <Button title="Post!" onPress={saveContent} />
      </View>
    </SafeAreaView>
  );
};

export default CreatePost;
