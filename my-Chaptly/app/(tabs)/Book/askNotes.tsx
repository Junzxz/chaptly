import { View, Text, TouchableOpacity, SafeAreaView, Platform, StatusBar, ScrollView, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { app } from '@/firebaseConfig';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { auth } from '@/firebaseConfig';

export default function AskNotesScreen() {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);

  const submitQuestion = async () => {
    if (!question.trim()) return;

    try {
      setLoading(true);
      const user = auth.currentUser;
      console.log('askNotes auth uid:', user?.uid);

      if (!user) {
        Alert.alert('Sign in required', 'Please log in first.');
        return;
      }

      const functions = getFunctions(app, 'us-central1');
      const askNotes = httpsCallable(functions, 'askNotes');
      
      const result = await askNotes({
        question: question.trim(),
      });

      console.log('Response from backend:', result.data);
      setResponse(result.data);
    } catch (error) {
      console.error('Error submitting question:', error);
      Alert.alert('Error', 'Failed to submit question. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        backgroundColor: '#cbd5e1'
      }}
    >
      <StatusBar backgroundColor="#E2E8F0" barStyle="dark-content" />
      <ScrollView className="flex-1">
        <View className="flex-row items-center px-5 pt-5">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-4"
          >
            <Text className="text-xl font-baloo-bold">← Back</Text>
          </TouchableOpacity>
          <Text className="font-baloo-bold text-4xl">Ask my notes 📝</Text>
        </View>

        <View className="flex-1 px-5 py-6">
          <Text className="text-lg font-baloo-bold mb-4">
            Ask questions about your notes and reflections
          </Text>
          <View className="bg-white rounded-2xl p-6">
            <TextInput
              className="border border-gray-300 rounded-lg p-4 text-base"
              placeholder="Type your question here..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={6}
              value={question}
              onChangeText={setQuestion}
              style={{ textAlignVertical: 'top' }}
            />
            <TouchableOpacity
              className="bg-blue-500 rounded-lg px-6 py-3 mt-4 flex-row justify-center items-center"
              onPress={submitQuestion}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-baloo-bold text-center">Submit Question</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Response Section */}
          {response && (
            <View className="mt-8 bg-white rounded-2xl p-6">
              <Text className="text-xl font-baloo-bold mb-4">Answer</Text>
              <Text className="text-base leading-6 mb-6 text-gray-800">
                {response.answer}
              </Text>

              {response.relevantPoints && response.relevantPoints.length > 0 && (
                <>
                  <Text className="text-lg font-baloo-bold mb-3 mt-4">Based on your notes:</Text>
                  {response.relevantPoints.map((point: any, index: number) => (
                    <View key={index} className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <Text className="text-sm text-gray-700">{point.content}</Text>
                      <Text className="text-xs text-gray-500 mt-1">
                        Added: {new Date(point.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  ))}
                </>
              )}

              <TouchableOpacity
                className="bg-gray-300 rounded-lg px-4 py-2 mt-4"
                onPress={() => {
                  setResponse(null);
                  setQuestion('');
                }}
              >
                <Text className="text-gray-800 font-baloo-bold text-center">Ask Another Question</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
