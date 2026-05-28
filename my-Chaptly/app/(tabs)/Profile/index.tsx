import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '@/firebaseConfig';
import { useDisplayName } from '@/hooks/useDisplayName';
import { useEmailAdd } from '@/hooks/useEmail';


// ProfileScreen component that handles signing out and profile display
export default function ProfileScreen() {

  // Navigation hook from Expo Router
  const router = useRouter();

  // Custom hooks to reterive user data (display name and email)
  let displayName = useDisplayName();
  const displayEmail = useEmailAdd();

  // Sign out user and redirects them to the login screen
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.replace("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Render the user profile screen
  return (
    <View className='flex-1 bg-slate-200'>
      <View className="flex-1 items-center pt-20 mx-4">
        <Text className="text-2xl font-bold mb-8">Profile</Text>

        <Image
          source={require('../../../assets/images/default-avatar.png')}
          className="w-24 h-24 rounded-full mb-4"
        />

        <Text className="text-lg font-semibold">{displayName}</Text>
        <Text className="text-base text-gray-500 mb-8">{displayEmail}</Text>

        <TouchableOpacity
          className="w-full px-4 py-3 border border-gray-800 rounded-xl mt-2 items-center bg-white"
          onPress={() => router.push('/Profile/edit')}
        >
          <Text className="text-base">Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="w-full px-4 py-3 border border-red-500 rounded-xl mt-2 items-center bg-white"
          onPress={handleSignOut}
        >
          <Text className="text-base text-red-500 font-semibold">Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>

    )
}


