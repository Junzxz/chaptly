import { Redirect } from "expo-router";
import { useAuth } from "@/context/authContext";
import { Text } from "react-native";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Text>Loading...</Text>;
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  console.log(user.displayName)
  if (user.displayName === null || user.displayName === '') {
    return <Redirect href="/(auth)/name" />;
  }

  return <Redirect href="/(tabs)" />;
}