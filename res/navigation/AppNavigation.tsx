import React, { useEffect } from 'react';
import { View } from 'react-native';
import { createAppContainer, createSwitchNavigator } from 'react-navigation';
import { createStackNavigator } from 'react-navigation-stack';
import { useSelector } from 'react-redux';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import NotificationScreen from '../screens/NotificationScreen';
import Loading from '../components/Loading';
import mqttService from '../services/mqttService';

const AuthLoadingScreen = ({ navigation }: { navigation: any }) => {
  const { accessToken, userId, tenantId } = useSelector((state: any) => state.user);

  useEffect(() => {
    const hasAccessToken = Boolean(String(accessToken || '').trim());
    const hasUserId = Number(userId) > 0;
    const hasTenantId = Boolean(String(tenantId ?? '').trim());

    if (hasAccessToken && hasUserId && hasTenantId) {
      mqttService.connect();
    }

    navigation.navigate(hasAccessToken && hasUserId && hasTenantId ? 'AppStack' : 'AuthStack');
  }, [accessToken, navigation, tenantId, userId]);

  return (
    <View style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <Loading fetching />
    </View>
  );
};

const AppStack = createStackNavigator(
  {
    HomeScreen,
    NotificationScreen,
  },
  { headerMode: 'none' },
);

const AuthStack = createStackNavigator(
  {
    LoginScreen,
  },
  { headerMode: 'none' },
);

const SwitchStack = createSwitchNavigator(
  {
    AuthLoading: AuthLoadingScreen,
    AuthStack,
    AppStack,
  },
  { initialRouteName: 'AuthLoading' },
);

export default createAppContainer(SwitchStack);
