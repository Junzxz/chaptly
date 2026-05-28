import { Slot } from 'expo-router';
import { useAuth } from '@/context/authContext';
import { AuthProvider } from '@/context/authContext';
import * as Font from 'expo-font';
import "./global.css";
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { DailyBookProvider } from '@/context/dailyBookContext';
import { GamificationProvider } from '@/context/gamificationContext';
import { Text } from 'react-native';

export default function RootLayout() {
  return (
    <AuthProvider>
      <FontLoaderWrapper />
    </AuthProvider>
  );
}

function FontLoaderWrapper() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    Font.loadAsync({
      'Baloo2-Regular': require('../assets/fonts/Baloo2-Regular.ttf'),
      'Baloo2-Bold': require('../assets/fonts/Baloo2-Bold.ttf'),
    }).then(() => setFontsLoaded(true));
  }, []);

  if (!fontsLoaded) return <Text>Loading fonts...</Text>;

  return <InnerLayout />;
}

function InnerLayout() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) return <Text>Loading...</Text>;

  return (
    <DailyBookProvider>
      <GamificationProvider>
        <Slot />
      </GamificationProvider>
    </DailyBookProvider>
  );
}
