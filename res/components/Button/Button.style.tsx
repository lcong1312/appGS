import { StyleSheet } from 'react-native';
import Colors from '../../themes/Colors';

export default StyleSheet.create({
  container: {
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.mainColor,
    borderRadius: 3,
    flexDirection: 'row',
  },
  title: {
    fontSize: 19,
    color: Colors.white,
    fontWeight: 'bold',
    marginHorizontal: 7,
  }
});
