import React, { memo } from 'react';
import { View, StatusBar, Platform, } from 'react-native';
import { getStatusBarHeight } from 'react-native-status-bar-height';
import { getUniqueId, getManufacturer, hasDynamicIsland, getModel, getDeviceId } from 'react-native-device-info';
import { DEVICE_HEIGHT_SIZE_CONFIGS } from '../../constants';

type StatusBarStyle = "default" | "light-content" | "dark-content";
type optionalProps = {
  backgroundColor: any,
  barStyle: StatusBarStyle,
  height: any,
  skipAndroid: boolean
}

const defaultProps: optionalProps = {
  barStyle: 'light-content',
  backgroundColor: 'transparent',
  height: Platform.OS === 'ios' ? 0 : undefined,
  skipAndroid: false
}

const MyStatusBar = (props: optionalProps) => {
  const {
    barStyle,
    backgroundColor,
    height,
    skipAndroid
  } = props;

  const calcStatusBarHeight = () => {
    if (Platform.OS === 'android') {
      return undefined;
    }

    const currentDevice = DEVICE_HEIGHT_SIZE_CONFIGS.filter(e =>
      e.platformOS === Platform.OS
      && getDeviceId().includes(e.deviceId)
      && getModel().includes(e.modelName));
    if (currentDevice && currentDevice.length > 0) {
      return currentDevice[0].statusBarHeight;
    }
    return 0;
  };

  // uu tien theo thu tu: 1-height truyen vao; 2-height trong const config; 3-status bar's height from react-native-status-bar-height (deprecated!)
  const TOP = height || calcStatusBarHeight() || getStatusBarHeight(skipAndroid);

  return (
    <View>
      <View style={{ backgroundColor, width: '100%', height: TOP }} />
      <StatusBar
        translucent
        backgroundColor={backgroundColor}
        hidden={false}
        barStyle={barStyle}
      />
    </View>
  );
};
MyStatusBar.defaultProps = defaultProps;
export default memo(MyStatusBar);
