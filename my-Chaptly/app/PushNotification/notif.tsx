import { useEffect } from 'react';
import { PermissionsAndroid } from 'react-native';
import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { saveFcmToken } from '@/utils/firestore';

// Request user permission for notifications
const requestUserPermission = async () => {
  const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  if (granted === PermissionsAndroid.RESULTS.GRANTED) {
    console.log('Notification permission granted');
  } else {
    console.log('Notification permissions denied');
  }
};

// Get Firebase Cloud Messaging token
const getMyToken = async () => {
  try {
    const messagingInstance = getMessaging();  // Get the messaging instance
    const token = await getToken(messagingInstance);  // Get the token without passing the app instance
    saveFcmToken(token);
    console.log('FCM Token:', token);
  } catch (error) {
    console.error('Failed to get token:', error);
    return null
  }
};

export const useNotification = () => {
  useEffect(() => {
    requestUserPermission();
    getMyToken();
  }, []);
};
