import React, { useEffect, useState } from 'react';
import {
  View,
  ImageBackground,
  Image,
  TextInput,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import styles from './LoginScreen.style';
import { IMG_BACKGROUND, IC_TRAN_ANH,Logo } from '../../assets';
import MyStatusBar from '../../components/MyStatusBar';
import { Colors } from '../../themes';
import { USER, PASSWORD,TENANT } from '../../constants';
import { useDispatch } from 'react-redux'
import Api from '../../api/user';
import Loading from '../../components/Loading';
import { loginSucess } from '../../redux/actions/UserAction';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = {
  navigation: any
}
const LoginScreen = (props: Props) => {
  const { navigation } = props;
  const [userName, setUserName] = useState('');
  const [passWord, setPassWord] = useState('');
  const [tenant, setTenant] = useState('');
  const [isLoading, setLoading] = useState(false);
  const dispatch = useDispatch();
  
  useEffect(() => {
    let isMounted = true;
    
    const loadTenantName = async () => {
      try {
        const savedTenantName = await AsyncStorage.getItem('tenantName');
        if (savedTenantName && isMounted) {
          setTenant(savedTenantName);
        }
      } catch (error) {
      }
    };
    
    loadTenantName();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const _onChangeText = (text: string, target: string) => {
    switch (target) {
      case USER:
        return setUserName(text);
      case PASSWORD:
        return setPassWord(text);
      case TENANT:
        return setTenant(text);
      default:
        return setUserName(text);
    }
  };

  const _TextInput = (target: string) => (
    <View style={styles.wrapInput}>
      <Icon
        name={
          target === USER
            ? 'user-friends'
            : target === PASSWORD
            ? 'user-lock'
            : 'building'
        }
        size={20}
        color={Colors.white}
        style={styles.iconInput}
      />
      <TextInput
        secureTextEntry={target === PASSWORD}
        placeholder={
          target === USER
            ? 'Số điện thoại hoặc tài khoản'
            : target === PASSWORD
            ? 'Mật khẩu'
            : 'Thuê bao'
        }
        style={styles.input}
        placeholderTextColor={Colors.white}
        onChangeText={(text: string) => _onChangeText(text, target)}
        value={
          target === USER
            ? userName
            : target === PASSWORD
            ? passWord
            : tenant
        }
      />
    </View>
  );

  const _Button = () => (
    <TouchableOpacity onPress={_onLogin} activeOpacity={0.8}>
      <LinearGradient colors={[Colors.mainColor, '#01291F']} style={styles.linearGradient}>
        <Text style={styles.buttonText}>ĐĂNG NHẬP</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const _ForgotPassword = () => (
    <TouchableOpacity onPress={_ForgotPassWord}>
      <Text style={styles.forgotPassword}>Quên mật khẩu</Text>
    </TouchableOpacity>
  );

  const _ForgotPassWord = () => {
    Alert.alert('Thông báo', 'Vui lòng liên hệ ban quản lý để được hỗ trợ');
  };

  const _onLogin = async () => {
    if (!userName) {
      return Alert.alert('Vui lòng nhập Tên đăng nhập');
    }
    if (!passWord) {
      return Alert.alert('Vui lòng nhập mật khẩu');
    }
    if (!tenant) {
      return Alert.alert('Vui lòng nhập thuê bao (tenant)');
    }
    try {
      setLoading(true);
      const ress = await Api.getTenant(tenant);
      
      if (!ress || !ress.data || !ress.data.result || !ress.data.result.tenantId) {
        Alert.alert('Lỗi', 'Không tìm thấy thông tin thuê bao');
        return;
      }
      
      const params = {
        userNameOrEmailAddress: userName,
        password: passWord,
        tenantId: ress.data.result.tenantId
      };
      const res = await Api.login(params);

      if (res && res.data && res.data.result) {
        const loginsucces = {
          ...res.data.result,
          tenantId: ress.data.result.tenantId,
        };
        dispatch(loginSucess(loginsucces));
        
        // Lưu thông tin vào AsyncStorage
        try {
          await AsyncStorage.setItem('tenantName', tenant);
          if (res.data.result.accessToken) {
            await AsyncStorage.setItem('accessToken', res.data.result.accessToken);
          }
          if (res.data.result.refreshToken) {
            await AsyncStorage.setItem('refreshToken', res.data.result.refreshToken);
          }
        } catch (storageError) {
          // Nếu lỗi khi lưu storage, vẫn cho phép đăng nhập
          console.log('Error saving to AsyncStorage:', storageError);
        }
        
        navigation.navigate('AppStack');
      } else {
        Alert.alert('Đăng nhập thất bại', 'Vui lòng thử lại');
      }
    } catch (error: any) {
      Alert.alert('Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      blurRadius={5}
      source={IMG_BACKGROUND}
      style={styles.container}
    >
      <MyStatusBar backgroundColor={Colors.transparent} />
      <View style={styles.wrapIcon}>
        <Image resizeMode="contain" source={Logo} style={styles.icon} />
      </View>
      <View style={styles.body}>
        {_TextInput(TENANT)}
        {_TextInput(USER)}
        {_TextInput(PASSWORD)}
        {_Button()}
        {_ForgotPassword()}
      </View>
      <Text style={styles.footer}> </Text>
      <Loading fetching={isLoading} />
    </ImageBackground>
  );
};

export default LoginScreen;
