// TODO: Migrate to @notifee/react-native for local notifications
// @react-native-firebase no longer supports notifications module in v6+
// import notifee from '@notifee/react-native';
import { Platform } from 'react-native';
import { Colors } from '../themes';
// import { AndroidNotification, IOSNotification } from "react-native-firebase/notifications";

type Notification = {
  android: AndroidNotification;
  ios: IOSNotification;
  body: string;
  data: { [key: string]: string };
  notificationId: string;
  sound?: string;
  subtitle?: string;
  title: string;
  setBody(body: string): Notification;
  setData(data: any): Notification;
  setNotificationId(notificationId: string): Notification;
  setSound(sound: string): Notification;
  setSubtitle(subtitle: string): Notification;
  setTitle(title: string): Notification;
}

const pushNotification = async (notification: Notification) => {
  // TODO: Rewrite using @notifee/react-native
  // Example migration:
  // await notifee.displayNotification({
  //   title: notification.title,
  //   body: notification.body,
  //   android: {
  //     channelId: 'EcomedicDoctorManager',
  //     smallIcon: 'ic_launcher',
  //     color: Colors.blue,
  //   },
  // });
};

export default pushNotification
