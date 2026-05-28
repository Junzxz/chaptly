import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/authContext';
import { saveJournalEntry } from '@/utils/firestore';

export default function NewEntryPage() {
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  const handleSave = async () => {
    if (!date || !content || !title) {
      Alert.alert('Missing fields', 'Please enter a date, title, and content.');
      return;
    }

    if (!user) {
      Alert.alert('User not found', 'Please log in again.');
      return;
    }

    try {
      await saveJournalEntry(user.uid, content, date, title);
      router.replace('/Journal'); // Navigate back to journal list
    } catch (error) {
      console.error('Failed to save journal entry:', error);
      Alert.alert('Error', 'Failed to save your entry. Try again later.');
    }
  };

  return (
    <View
      style={{
        flex: 1,
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 50 : 30,
        backgroundColor: 'white',
      }}
    >
      {/* 🔙 Back Button */}
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 18, color: '#007AFF' }}>{'\u2190'} Back</Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 24, marginBottom: 10 }}>New Journal Entry</Text>

      <Text style={{ marginBottom: 5 }}>Date (e.g. 2024-05-29):</Text>
      <TextInput
        value={date}
        onChangeText={setDate}
        placeholder="Enter date"
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 15,
        }}
      />

      <Text style={{ marginBottom: 5 }}>Title:</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Enter a title"
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginBottom: 15,
        }}
      />

      <Text style={{ marginBottom: 5 }}>Reflection:</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Write your thoughts..."
        multiline
        style={{
          height: 150,
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          textAlignVertical: 'top',
          marginBottom: 20,
        }}
      />

      <Button title="Save Entry" onPress={handleSave} />
    </View>
  );
}

