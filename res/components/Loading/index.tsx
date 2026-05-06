import React from 'react';
import { View } from 'react-native';

// Styles
import { MaterialIndicator } from 'react-native-indicators';
import styles from './Loading.style';
type Props = {
  style: any,
  fetching: boolean,
  sizeIndicator: number
}
const defaultProps = {
  style: null,
  fetching: true,
  sizeIndicator: 25
};

const Loading = (props: Props) => {
  const { style, fetching, sizeIndicator } = props;
  if (!fetching) return null;
  return (
    <View style={[styles.container, style]}>
      <MaterialIndicator color="#EC5252" size={sizeIndicator} />
    </View>
  );
}
Loading.defaultProps = defaultProps
export default Loading;
