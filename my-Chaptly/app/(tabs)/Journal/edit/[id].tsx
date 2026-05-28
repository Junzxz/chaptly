import { useEffect, useState } from "react";
import {
  View,
  TextInput,
  Text,
  Button,
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/context/authContext";
import { getJournalEntries, updateJournalEntryById } from "@/utils/firestore";

export default function EditEntryScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();

  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEntry = async () => {
      if (!user || typeof id !== "string") return;

      const allEntries = await getJournalEntries(user.uid);
      const target = allEntries.find((e) => e.id === id);

      if (target) {
        setDate(target.date);
        setTitle(target.title || "");
        setContent(target.content);
      } else {
        Alert.alert("Not Found", "Entry not found.");
        router.replace("../index");
      }

      setLoading(false);
    };

    loadEntry();
  }, [id, user]);

  const handleSave = async () => {
    if (!user || typeof id !== "string") return;

    try {
      await updateJournalEntryById(user.uid, id, { date, content, title });
      Alert.alert("Success", "Journal entry updated.");
      router.replace("/Journal");
    } catch (err) {
      Alert.alert("Error", "Failed to update entry.");
      console.error(err);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View
      className="flex-1 bg-white px-4"
      style={{ paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 50 : 50 }}
    >
      {/* 🔙 Back Button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          marginBottom: 10,
          paddingVertical: 8,
          paddingHorizontal: 12,
          alignSelf: "flex-start",
        }}
        hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
      >
        <Text className="text-xl text-blue-600">{'\u2190'} Back</Text>
      </TouchableOpacity>

      <Text className="text-2xl font-bold mb-2">Edit Journal Entry</Text>

      <Text className="text-sm text-gray-700 mt-2">Date</Text>
      <TextInput
        value={date}
        onChangeText={setDate}
        placeholder="YYYY-MM-DD"
        className="border border-gray-300 p-2 rounded"
      />

      <Text className="text-sm text-gray-700 mt-4">Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Title of your entry"
        className="border border-gray-300 p-2 rounded"
      />

      <Text className="text-sm text-gray-700 mt-4">Content</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        multiline
        placeholder="Edit your reflection..."
        className="border border-gray-300 p-2 rounded h-40 text-start"
      />

      <View className="mt-5">
        <Button title="Save Changes" onPress={handleSave} />
      </View>
    </View>
  );
}
