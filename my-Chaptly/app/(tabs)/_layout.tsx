import React from 'react';
import { useAuth } from '@/context/authContext';
import { Tabs, Redirect } from 'expo-router';
import { Entypo, Feather, Ionicons } from '@expo/vector-icons';

const _layout = () => {

  // Tabs compoment to create a tab bar at the bottom of the screen
  // Allows users to navigate to different pages and features of the app

  const { user, loading } = useAuth();
  
  return (
      <Tabs screenOptions={{headerShown: false}}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              headerShown: false,
              tabBarIcon: () => <Entypo name="home" size={24} color="black" />
            }}
          />
          
          <Tabs.Screen
            name="Book"
            options={{
              title: 'Books',
              headerShown: false,
              tabBarIcon: () => <Feather name="book" size={24} color="black" />
            }}
          />

          <Tabs.Screen
            name="Journal"
            options={{
              title: 'Journal',
              headerShown: false,
              tabBarIcon: () => <Feather name="book-open" size={24} color="black" />
            }}
          />

          <Tabs.Screen
            name="Social"
            options={{
              title: 'Social',
              headerShown: false,
              tabBarIcon: () => <Entypo name="users" size={24} color="black" />
            }}
          />

          <Tabs.Screen
            name="Profile"
            options={{
              title: 'Profile',
              headerShown: false,
              tabBarIcon: () => <Ionicons name="person-outline" size={24} color="black" />
            }}
          />
    </Tabs>
  );
};

export default _layout;