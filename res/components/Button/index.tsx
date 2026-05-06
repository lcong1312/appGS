import React, { memo } from 'react';
import { TouchableOpacity, Text, ViewStyle } from 'react-native';

import styles from './Button.style';

type optionalProps = {
  onPress: () => void,
  title: string,
  style: ViewStyle,
  styleTitle: Object,
  disabled: boolean,
  renderIconLeft: any,
  renderIconRight: any,
  activeOpacity: any
}

const defaultProps = {
  onPress: () => { },
  style: {},
  styleTitle: {},
  disabled: false,
  renderIconLeft: null,
  renderIconRight: null,
  activeOpacity: 0.5,
  title: 'Title',
};

const Button = (props: optionalProps) => {
  const {
    onPress, 
    title, 
    style, 
    styleTitle, 
    disabled, 
    renderIconLeft,
    renderIconRight,
    activeOpacity
  } = props;

  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      activeOpacity={activeOpacity}
      style={[styles.container, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      {renderIconLeft}
      <Text style={[styles.title, styleTitle]}>{title}</Text>
      {renderIconRight}
    </TouchableOpacity>
  );
};
Button.defaultProps = defaultProps;
export default memo(Button);
