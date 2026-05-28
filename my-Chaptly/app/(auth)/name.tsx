import { View, Text, TextInput, Button, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import { auth, db } from '@/firebaseConfig'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { addName } from '@/utils/firestore'
import { Router, useRouter } from 'expo-router'
import { updateProfile } from 'firebase/auth'

const name = () => {
  const [username, setUsername] = useState('')
  const [nameText, setNameText] = useState('')
  const [nameSafe, setNameSafe] = useState(false)

  const checkUsername = async () => {
    try {
      const docRef = doc(db, 'usernames', username)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        setNameText("Username exists")
        setNameSafe(false)
      } else {
        setNameText("Username available!")
        setNameSafe(true)
      }
    } catch (error) {
      console.error("Unable to check username: ", error)
    }
  }

  const saveName = async () => {
    if (!nameSafe) {
      //create alert
      Alert.alert("Unable to save", "Name did not meet requirements",[
        {
          text:"Ok"
        }
      ])
    } else {
      //write to database
      const uid = auth.currentUser?.uid
      const router = useRouter();
      if (auth.currentUser == null) {
        return
      }
      await setDoc(doc(db, "usernames", username), {uid: uid, username: username}, {merge: true});
      await addName(username);
      await updateProfile(auth.currentUser, { displayName: username });
      await auth.currentUser?.reload();
      router.replace("/");
    }
  }

  useEffect(() => {
    if (username.length < 5) {
      setNameText("Name is too short")
      setNameSafe(false)
    } else {
      checkUsername()
    }
  }, [username])

  return (
    <View className='flex-1 justify-center m-4'>
      <TextInput
          placeholder='Pick a unqiue username'
          keyboardType='default'
          autoCapitalize="none"
          className='border border-gray-300 rounded-xl px-4 py-3 mb-6 text-base'
          onChangeText={text => setUsername(text)}
          value={username}
      />
      <Text>{nameText}</Text>
      <Button title='Confirm?' onPress={saveName}></Button>
    </View>
  )
}

export default name