/* eslint-disable no-console */
import messaging from '@react-native-firebase/messaging';


const requestPermission = async () => {
  const enabled = await messaging().hasPermission();
  if (enabled) {
    // user has permissions
    return true;
  }
  // user doesn't have permission
  try {
    await messaging().requestPermission();
    // User has authorised
    return true;
  } catch (error) {
    // User has rejected permissions
    return false;
  }
};

const getFCMToken = async () => {
  const fcmToken = await messaging().getToken();
  if (fcmToken) {
    return fcmToken
  } else {
    // user doesn't have a device token yet
  }
};

export {
  requestPermission,
  getFCMToken
};
