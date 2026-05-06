import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, TouchableOpacity, Alert } from 'react-native';
import styles from './Notification.style';
import HeaderBar from '../../components/HeaderBar';
import { Colors } from '../../themes';
import { useSelector } from 'react-redux';
import Api from '../../api/home';
import Loading from '../../components/Loading';
import EventBus from '../../services/EventBus';
import { NOTIFICATION } from '../../constants';
import Icon from 'react-native-vector-icons/FontAwesome';
import moment from 'moment';

type Props = { navigation: any; };

type RawItem = {
  tenantId: number;
  userId: number;
  state: number; // 0 = Unread, 1 = Read (ABP)
  notification: {
    tenantId: number;
    notificationName: string;
    data: {
      message?: string;
      type?: string;
      properties?: { Message?: string };
    };
    entityType: string | null;
    entityTypeName: string | null;
    entityId: string | null;
    severity: number;
    creationTime: string; // ISO
    id: string;           // notification id
  };
  id: string;             // userNotificationId (cần dùng để mark read)
};

type UiItem = {
  id: string;           // userNotificationId
  title: string;
  message: string;
  creationTime: string;
  state: number;        // 0=Unread,1=Read
  severity: number;
  raw: RawItem;
};

const NotificationScreen = ({ navigation }: Props) => {
  const [isLoading, setLoading] = useState(false);
  const [items, setItems] = useState<UiItem[]>([]);
  const { accessToken } = useSelector((state: any) => state.user);

  useEffect(() => {
    initData();
    const listener = () => {
      initData();
    };
    EventBus.addListener(NOTIFICATION, listener);
    return () => EventBus.removeListener(listener);
  }, []);

  const extractTitle = (it: RawItem) =>
    it?.notification?.data?.properties?.Message ??
    it?.notification?.data?.message ??
    it?.notification?.notificationName ??
    'Thông báo';

  const extractMessage = (it: RawItem) =>
    it?.notification?.data?.message ??
    it?.notification?.data?.properties?.Message ??
    it?.notification?.notificationName ??
    '';

  const initData = async () => {
    try {
      setLoading(true);
      const res = await Api.GetNotifi(accessToken);
      const rawItems: RawItem[] = res?.data?.result?.items ?? [];
      const mapped: UiItem[] = rawItems.map((it) => ({
        id: it?.id ?? it?.notification?.id,
        title: String(extractTitle(it)),
        message: String(extractMessage(it)),
        creationTime: it?.notification?.creationTime ?? '',
        state: it?.state ?? 1,
        severity: it?.notification?.severity ?? 0,
        raw: it,
      }));
      setItems(mapped);
    } catch (error) {
      console.log('GetNotifi error:', error);
      Alert.alert('Đã có lỗi xảy ra', 'Vui lòng thử lại');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (userNotificationId: string) => {
    try {
      const res = await Api.ReadNotifi(userNotificationId, accessToken);

      const updatedId =
        res?.data?.result?.items?.[0]?.id ?? userNotificationId;

      setItems((prev) =>
        prev.map((x) => (x.id === updatedId ? { ...x, state: 1 } : x))
      );
    } catch (e) {
      console.log('ReadNotifi error:', e);
    }
  };

  const onPressItem = async (item: UiItem) => {
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, state: 1 } : x))
    );
    await markAsRead(item.id);
  };

  const renderItem = ({ item }: { item: UiItem }) => {
    const isUnread = item.state === 0;

    const title = item.raw?.notification?.notificationName ?? 'Thông báo';
    const message =
      item.raw?.notification?.data?.message ??
      item.raw?.notification?.data?.properties?.Message ??
      '';

    return (
      <TouchableOpacity
        onPress={() => onPressItem(item)}
        style={[
          styles.item,
          { backgroundColor: isUnread ? '#F1F4F6' : Colors.white },
        ]}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: '#ddd',
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
          }}
        >
          <Icon name={isUnread ? 'bell' : 'bell-o'} size={20} color="#FFA500" />
        </View>

        <View style={styles.wrapTitle}>
          <Text
            style={[styles.itemTitle, { fontWeight: isUnread ? '700' : '500' }]}
            numberOfLines={1}
          >
            {title}
          </Text>

          {!!message && (
            <Text style={styles.itemDes} numberOfLines={2}>
              {message}
            </Text>
          )}

          {!!item.creationTime && (
            <Text style={styles.itemTime}>
              {moment(item.creationTime).format('DD/MM/YYYY HH:mm')}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={{ padding: 24, alignItems: 'center' }}>
      <Icon name="inbox" size={28} color="#999" />
      <Text style={{ marginTop: 8, color: '#666' }}>Không có thông báo</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <HeaderBar title="Thông báo" />
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(it) => it.id}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={{ flexGrow: 1 }}
      />
      <Loading fetching={isLoading} />
    </View>
  );
};

export default NotificationScreen;
