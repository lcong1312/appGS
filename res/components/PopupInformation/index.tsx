import React, { memo, useState, useEffect, useRef } from 'react';
import {
	View, Text, Modal,
	Image, TextInput,
	TouchableOpacity,
	Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import styles from './PopupInformation.style';
import Button from '../Button';
import EventBus from '../../services/EventBus';
import { SHOW_POPUP_INFORMATION } from '../../constants';
import { Colors } from '../../themes';
import { IC_USER } from '../../assets';
import Icon from 'react-native-vector-icons/EvilIcons';
import { useDispatch, useSelector } from 'react-redux';
import { changeNickNameSuccess } from '../../redux/actions/UserAction';
import Loading from '../../components/Loading';
import Api from '../../api/home';
import VersionCheck from 'react-native-version-check';

const defaultParam = {
	title: 'Nguyen Van A',
	subTitle: '0987654321',
	fcmToken: '',
	showNickName: false
}

const PopupInformation = () => {
	const [isLoading, setLoading] = useState(false);
	const [visible, setVisible] = useState(false);
	const [title, setTitle] = useState(defaultParam.title);
	const [subTitle, setSubTitle] = useState(defaultParam.subTitle);
	const [isShowNickName, setIsShowNickName] = useState(defaultParam.showNickName);
	const [newNickName, setNewNickName] = useState('');
	const [fcmToken, setFcmToken] = useState(defaultParam.fcmToken);
	const ref = useRef({ onPress: () => { }, onNewPass: () => { } }).current;

	const { idTaikhoan } = useSelector((state: any) => state.user);
	const dispatch = useDispatch();

	useEffect(() => {
		const listener = (data: any) => {
			setVisible(data.visible);
			setTitle(data.title);
			setSubTitle(data.subTitle);
			setFcmToken(data.FcmToken);
			setNewNickName(data.NickName);
			setIsShowNickName(data.showNickName);
			ref.onPress = data.onPress;
			ref.onNewPass = data.onNewPass;
		};
		EventBus.addListener(SHOW_POPUP_INFORMATION, listener);
		return () => EventBus.removeListener(listener);
	}, []);

	const _onClosePress = () => {
		setVisible(false);
	};

	const _onChangeNickName = async () => {
		if (!newNickName.trim()) return;
		setLoading(true);
		const res = await Api.changeNickName(idTaikhoan, 3, newNickName.trim());
		if (res?.data?.result) {
			dispatch(changeNickNameSuccess({ nickName: newNickName.trim() }));
		}
		setLoading(false);
	};

	return (
		<Modal animationType="fade" transparent visible={visible}>
			<View style={styles.container}>
				<View style={styles.modal}>
					<LinearGradient
						colors={['#ffffff', '#f4f6f9']}
						style={styles.gradient}
					>
						<TouchableOpacity onPress={_onClosePress} style={styles.closeIcon}>
							<Icon name="close" size={35} color={Colors.grey} />
						</TouchableOpacity>

						<View style={styles.avatarContainer}>
							<View style={styles.avatar}>
								<Image source={IC_USER} style={styles.avatarImage} />
							</View>
							<Text style={styles.name}>{title.toUpperCase()}</Text>
							<Text style={styles.phone}>{subTitle}</Text>
						</View>

						{isShowNickName && (
							<View style={styles.nicknameBox}>
								<TextInput
									style={styles.nicknameInput}
									placeholder="Nhập nickname..."
									placeholderTextColor={Colors.grey}
									value={newNickName}
									// onChangeText={setNewNickName}
								/>
								{/* <TouchableOpacity onPress={_onChangeNickName}>
									<Icon name="check" size={30} color={Colors.mainColor} />
								</TouchableOpacity> */}
							</View>
						)}

						<View style={styles.footer}>
							<Text style={styles.versionText}>
								Phiên bản ({Platform.OS}): {VersionCheck.getCurrentVersion()}
							</Text>
							<Button
								onPress={() => {
									_onClosePress();
									ref.onPress();
								}}
								style={styles.logoutButton}
								title="Đăng xuất"
							/>
						</View>
					</LinearGradient>
					<Loading fetching={isLoading} />
				</View>
			</View>
		</Modal>
	);
};

export default memo(PopupInformation);
