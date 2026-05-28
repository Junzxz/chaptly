import { Text, View } from 'react-native'
import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {
  return (
    <Stack screenOptions={{headerShown: false}}>
        <Stack.Screen name="index" options={{headerShown: false}}/>
        <Stack.Screen name="[date]"/>
        <Stack.Screen name="new"/>
        <Stack.Screen name="edit/[id]"/>
    </Stack>
  )
}

export default _layout
