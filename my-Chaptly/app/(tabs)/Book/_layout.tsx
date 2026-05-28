import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import React from 'react';

export default function BookLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="addBook" options={{ headerShown: false }} />
      <Stack.Screen name="askNotes" options={{ headerShown: false }} />
      <Stack.Screen name="details/[bookID]" options={{ headerShown: false }} />
    </Stack>
  );
}