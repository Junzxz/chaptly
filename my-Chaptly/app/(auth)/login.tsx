import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, Text, Alert, TouchableOpacity } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '@/context/authContext';
import { auth } from '@/firebaseConfig';
import { useRouter } from 'expo-router';

// loginScreen componenet handles login screen and login and sign up logic
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const  { user }  = useAuth();

  // Function to sign user in
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password.');
      return;
    }
    try {
      console.log('Email:', email)
      console.log('Password:', password)
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/'); // Redirect after login
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    }
  };

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user, router]);

  if (user) {
    // Return null while redirecting
    return null;
  }

  // Renders the login screen
  return (
    <View className="flex-1 bg-white px-8 justify-center">
      <Text className="text-4xl font-bold mb-8 text-center">Welcome Back</Text>

      <TextInput
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        className="border border-gray-300 rounded-xl px-4 py-3 mb-4 text-base"
        onChangeText={setEmail}
        value={email}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-base"
        onChangeText={setPassword}
        value={password}
      />

      <Button title="Log In" onPress={handleLogin} />

      <TouchableOpacity
        onPress={() => router.push('/signup')}
        className="mt-6"
      >
        <Text className="text-center text-blue-600">Don't have an account? Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}