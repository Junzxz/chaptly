import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/context/authContext';

export default function AuthLayout() {

  const {user, loading} = useAuth()

  return (
    <Stack screenOptions={{headerShown: false}} >
        <Stack.Screen name='login'/>
        <Stack.Screen name='signup'/>
    </Stack>
  );
}
