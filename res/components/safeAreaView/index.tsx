import React from 'react';
import { View, StatusBar, Platform } from 'react-native';
import SafeAreaView from 'react-native-safe-area-view';
import Colors from '../../themes/Colors';
import styles from './safeAreaView.style';

type SafeAreaViewForceInsetValue = 'always' | 'never';
type StatusBarStyle = "default" | "light-content" | "dark-content";
type optionalParam = {
  forceInset?: {
    top?: SafeAreaViewForceInsetValue;
    bottom?: SafeAreaViewForceInsetValue;
    left?: SafeAreaViewForceInsetValue;
    right?: SafeAreaViewForceInsetValue;
    horizontal?: SafeAreaViewForceInsetValue;
    vertical?: SafeAreaViewForceInsetValue;
  },
  style?: any,
  bottomColor?: string,
  topColor?: string,
  barStyle?: StatusBarStyle
}

const defaultProps: optionalParam = {
  forceInset: {
    bottom: 'always',
    top: 'always'
  },
  style: {},
  bottomColor: Colors.black,
  topColor: Colors.black,
  barStyle: 'light-content'
}
const { OS } = Platform;
const safeAreaView = (param: optionalParam = defaultProps) => (Component: any) => (props: any) => {
  const { forceInset, style, bottomColor, barStyle, topColor } = param
  StatusBar.setBarStyle(barStyle || 'light-content');
  StatusBar.setBackgroundColor(Colors.transparent)
  StatusBar.setTranslucent(true)
  return (
    <View style={styles.container}>
      <SafeAreaView
        forceInset={{...defaultProps.forceInset, ...forceInset}}
        style={[
          {
            flex: 1,
            backgroundColor: topColor || Colors.black,
            paddingTop: OS == 'android' ? 0 : StatusBar.currentHeight
          },
          style
        ]}
      >
        {bottomColor ? (
          <View
            style={[styles.buttomView, { backgroundColor: bottomColor }]}
          />
        ) : null}
        <Component {...props} />
      </SafeAreaView>
    </View>
  );
};
export default safeAreaView;
