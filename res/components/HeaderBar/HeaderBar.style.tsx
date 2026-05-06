import { StyleSheet, Platform } from 'react-native';
import Colors from '../../themes/Colors';
import { getStatusBarHeight } from 'react-native-status-bar-height';
import { getUniqueId, getManufacturer, hasDynamicIsland, getModel, getDeviceId } from 'react-native-device-info';
import { DEVICE_HEIGHT_SIZE_CONFIGS } from '../../constants';

const calcHeaderBarHeight = () => {
  if (Platform.OS === 'ios') {
    const currentDevice = DEVICE_HEIGHT_SIZE_CONFIGS.filter(e =>
      e.platformOS === Platform.OS
      && getDeviceId().includes(e.deviceId)
      && getModel().includes(e.modelName));
    if (currentDevice && currentDevice.length > 0) {
      return currentDevice[0].headerBarHeight;
    }
  }

  return 0;
};

const TOP = calcHeaderBarHeight() + getStatusBarHeight(false);

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 45 + TOP,
    alignItems: 'center',
    paddingTop: TOP,
    backgroundColor: Colors.white,
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  title: {
    color: '#059669',
    fontWeight: 'bold',
    fontFamily: 'Arial',
    fontSize: 22,
    flex: 1,
    textAlign: 'center'
  },
  textSearchInput: {
    flex: 1,
    height: 35,
    color: '#ffb850',
    borderWidth: 1,
    borderColor: Colors.colorBoder,
    borderRadius: 5,
    fontSize: 17,
    marginHorizontal: 5,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  wrapIconNotify: {
    width: 17,
    height: 21,
  },
});
