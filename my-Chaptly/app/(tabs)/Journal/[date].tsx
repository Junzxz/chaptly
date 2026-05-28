import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useAuth } from '@/context/authContext';
import {
  getJournalEntryByDate,
  deleteJournalEntryByDate,
} from '@/utils/firestore';

export default function EntryPage() {
  const { date } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();

  const [entry, setEntry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  useEffect(() => {
    const fetchEntry = async () => {
      if (user && typeof date === 'string') {
        const result = await getJournalEntryByDate(user.uid, date);
        setEntry(result);
      }
      setLoading(false);
    };
    fetchEntry();
  }, [user, date]);

  const handleDelete = async () => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (user && typeof date === 'string') {
            await deleteJournalEntryByDate(user.uid, date);
            router.replace('/Journal');
          }
        },
      },
    ]);
  };

  const handleAnalyze = async () => {
    if (!entry?.content) return;
    setAnalyzing(true);

    try {
      const response = await fetch('https://us-central1-orbital25.cloudfunctions.net/analyzeReflection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reflectionText: entry.content }),
      });

      const data = await response.json();
      const resultText = data.result;

      if (!resultText) throw new Error('Invalid response from backend');

      const books = JSON.parse(resultText);
      setRecommendations(books);
    } catch (err) {
      console.error('❌ Error analyzing:', err);
      Alert.alert('Error', 'Failed to analyze reflection.');
    }

    setAnalyzing(false);
  };

  const handleEdit = () => {
    if (entry?.id) {
      router.push(`/Journal/edit/${entry.id}`);
    } else {
      Alert.alert('Edit Error', 'Entry ID not found.');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#ffffff' }}>
      {/* Top Bar */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 20,
          paddingTop: 50,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: '#007AFF', fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Journal Entry</Text>
        <TouchableOpacity onPress={handleEdit}>
          <Text style={{ color: '#007AFF', fontSize: 16 }}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Body */}
      <View style={{ paddingHorizontal: 20 }}>
        {loading ? (
          <ActivityIndicator />
        ) : !entry ? (
          <Text>No entry found.</Text>
        ) : (
          <>
            {/* Entry Card */}
            <View
              style={{
                backgroundColor: '#f2f2f2',
                borderRadius: 20,
                padding: 20,
                marginBottom: 20,
              }}
            >
              {/* Title */}
              <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 6 }}>
                {entry.title || 'Untitled Entry'}
              </Text>

              {/* Date */}
              <Text style={{ color: '#888', marginBottom: 10 }}>
                {new Date(date as string).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>

              {/* Content */}
              <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 20 }}>
                {entry.content}
              </Text>

              <TouchableOpacity
                onPress={handleAnalyze}
                style={{
                  backgroundColor: '#007AFF',
                  paddingVertical: 14,
                  borderRadius: 18,
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
                  🧠 Analyze Reflection
                </Text>
              </TouchableOpacity>
            </View>

            {/* Delete Button */}
            <TouchableOpacity onPress={handleDelete} style={{ alignSelf: 'center' }}>
              <Text style={{ color: 'red', fontSize: 16, fontWeight: 'bold' }}>
                Delete Entry
              </Text>
            </TouchableOpacity>

            {/* Loading + Results */}
            {analyzing && <ActivityIndicator style={{ marginTop: 20 }} />}
            {recommendations.length > 0 && (
              <View style={{ marginTop: 30 }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
                  Recommended Books:
                </Text>
                {recommendations.map((book, index) => (
                  <Text key={index} style={{ fontSize: 16 }}>
                    📘 {book.title} — {book.author}
                  </Text>
                ))}
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
