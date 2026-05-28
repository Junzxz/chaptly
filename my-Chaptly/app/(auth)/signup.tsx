import { View, TextInput, Button, Alert } from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import React, { useState } from 'react';
import { auth, db } from '@/firebaseConfig';
import { useRouter } from 'expo-router';

// Signup screen component handles new user registration
const signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const router = useRouter();

  // Handles user registration with Firebase Auth and Firestore
  const handleSignup = async () => {
    try {
      // Create user account
      const userCreds = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCreds.user;
      console.log('User created:', user);

      // Optionally set display name
      await updateProfile(user, {
        displayName: null, // Or use username if collected
      });

      // Force Firebase auth reload
      await auth.currentUser?.reload();

      // Store user data in Firestore with default fields
      await setDoc(doc(db, 'users', user.uid), {
        displayName: null,
        email: email,
        time: '00:00',
        avatar: 'boy-avatar',      // default avatar
        xp: 0,                      // start with 0 XP
        level: 1,                   // start at level 1
        streak: 0,                  // streak starts at 0
        lastActiveDate: null        // for streak tracking
      });

      //  Redirect to home screen
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Sign up failed', error.message);
    }
  };

  // Renders the sign up screen
  return (
    <View className="flex-1 justify-center px-4 py-5">
      <TextInput
        placeholder="Email:"
        keyboardType="email-address"
        autoCapitalize="none"
        className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-base"
        onChangeText={setEmail}
        value={email}
      />
      <TextInput
        placeholder="Password: (1 uppercase, 1 lowercase and 1 symbol)"
        secureTextEntry
        className="border border-gray-300 rounded-xl px-4 py-3 mb-6 text-base"
        onChangeText={setPassword}
        value={password}
      />
      <Button title="Sign Up" onPress={handleSignup} />
    </View>
  );
};

export default signup;