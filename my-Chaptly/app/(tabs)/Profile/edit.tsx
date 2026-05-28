import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Button,
  Alert,
  Platform,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '@/firebaseConfig';
import {
  changeName,
  getSelectedTime,
  saveSelectedTime,
} from '@/utils/firestore';
import {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { getDoc, doc } from 'firebase/firestore';

export default function EditProfile() {
  const [date, setDate] = useState<Date>(new Date(1598051730000));
  const router = useRouter();
  const [newName, setNewName] = useState('');
  const [warningText, setWarningText] = useState('');
  const [safeState, setSafeState] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  useEffect(() => {
    if (newName.length < 5) {
      setWarningText('Username has to be > 5 letters');
      setSafeState(false);
    } else {
      checkUsername();
    }
  }, [newName]);

  const checkUsername = async () => {
    try {
      const docRef = doc(db, 'usernames', newName);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setWarningText('Username exists');
        setSafeState(false);
      } else {
        setWarningText('Username available!');
        setSafeState(true);
      }
    } catch (error) {
      console.error('Unable to check username: ', error);
    }
  };

  useEffect(() => {
    const fetchTime = async () => {
      const userTime = await getSelectedTime();
      if (typeof userTime === 'string') {
        setSelectedTime(userTime);
      }
    };
    fetchTime();
  }, []);

  const onChange = async (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
      const hours = selectedDate.getHours().toString().padStart(2, '0');
      const minutes = selectedDate.getMinutes().toString().padStart(2, '0');
      const formattedTime = `${hours}:${minutes}`;
      setSelectedTime(formattedTime);
      await saveSelectedTime(formattedTime);
    }
  };

  const showMode = (currentMode: 'date' | 'time') => {
    DateTimePickerAndroid.open({
      value: date,
      onChange,
      mode: currentMode,
      is24Hour: true,
    });
  };

  const showTimepicker = () => {
    showMode('time');
  };

  return (
    <View
      className="flex-1 bg-gray-50 px-5"
      style={{
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
      }}
    >
      {/* 🔙 Back Button */}
      <TouchableOpacity onPress={() => router.back()} className="mt-4">
        <Text className="text-blue-600 text-base">{'< Back'}</Text>
      </TouchableOpacity>

      {/*  Header */}
      <Text className="text-3xl font-bold mt-3 mb-6">Edit Profile</Text>

      {/* Username Section */}
      <Text className="text-xl font-semibold text-gray-800 mb-2">
        Change your display name
      </Text>
      <TextInput
        placeholder="Display Name"
        className="bg-white p-3 rounded-xl border border-gray-300 text-base mb-1"
        onChangeText={setNewName}
        value={newName}
      />
      <Text className="text-sm text-gray-500 mb-6">{warningText}</Text>

      {/* Time Picker */}
      <Text className="text-xl font-semibold text-gray-800 mb-2">
        Change time for push notification
      </Text>
      <Text className="text-gray-600 mb-2">
        Current selected: {selectedTime}
      </Text>
      <Button onPress={showTimepicker} title="Choose new time!" />

      {/* Save Button */}
      <TouchableOpacity
        onPress={() => {
          if (safeState) {
            changeName(newName);
            Alert.alert('New Profile Saved!', 'Successful!', [
              { text: 'Ok' },
            ]);
          } else {
            Alert.alert('Unable to save', 'Name did not meet requirements', [
              { text: 'Ok' },
            ]);
          }
        }}
        className="bg-black py-4 mt-10 rounded-xl items-center"
      >
        <Text className="text-white text-lg font-semibold">Save Changes</Text>
      </TouchableOpacity>
    </View>
  );
}