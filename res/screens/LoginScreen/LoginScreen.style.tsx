import { StyleSheet } from 'react-native';
import { Colors } from '../../themes';
import { BIG_SCREEN } from '../../constants/Screen';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 50,
    marginTop: BIG_SCREEN ? 30 : 15
  },
  icon: {
    width: 200,
    height: 100,
    marginTop:35,
    resizeMode: 'contain'
  },
  wrapIcon:{
    alignItems: 'center',
    marginTop: BIG_SCREEN ? 30 : 0
  },
  wrapInput: {
    width: '100%',
    height: 45,
    marginTop: 15,
    backgroundColor: Colors.white30,
    borderRadius: 20,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },
  titleInput: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: 'bold',
  },
  input: {
    flex: 1,
    color: Colors.white,
    marginLeft: 10,
    height: '100%',
    textAlignVertical: 'center',
  },
  footer: {
    color: Colors.blue,
    textAlign: 'center',
    fontSize: 17,
    marginBottom: 20
  },
  linearGradient: {
    height: 45,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15
  },
  buttonText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
  forgotPassword: {
    color: Colors.white,
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 10,
    // backgroundColor: Colors.black30,
  },
  register: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
    // backgroundColor: Colors.black30,
  },
  textRegister: {
    color: Colors.white,
    fontWeight: 'bold',
    marginLeft: 10,
    textDecorationLine: 'underline',

  },
  textExperience: {
    color: Colors.white,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  iconInput: {
    width: 24,
    textAlign: 'center',
    alignSelf: 'center',
  }
})