import { StyleSheet, Platform } from 'react-native';
import { Colors, Metrics } from '../../themes';

export default StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.4)',
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 20,
	},
	modal: {
		width: '100%',
		borderRadius: 20,
		overflow: 'hidden',
		backgroundColor: '#fff',
		elevation: 5,
	},
	gradient: {
		padding: 20,
	},
	closeIcon: {
		alignSelf: 'flex-end',
		marginBottom: 10,
	},
	avatarContainer: {
		alignItems: 'center',
		marginBottom: 20,
	},
	avatar: {
		backgroundColor: Colors.mainColor,
		width: 80,
		height: 80,
		borderRadius: 40,
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 10,
	},
	avatarImage: {
		width: 40,
		height: 40,
		tintColor: Colors.white,
	},
	name: {
		fontSize: 22,
		fontWeight: 'bold',
		color: Colors.textPrimary,
	},
	phone: {
		fontSize: 17,
		color: Colors.grey,
		marginTop: 4,
	},
	nicknameBox: {
		flexDirection: 'row',
		alignItems: 'center',
		borderWidth: 1,
		borderColor: Colors.lightGrey,
		borderRadius: 20,
		paddingHorizontal: 15,
		height: 45,
		marginBottom: 20,
		backgroundColor: '#fff',
	},
	nicknameInput: {
		flex: 1,
		color: Colors.mainColor,
		fontSize: 17,
	},
	footer: {
		alignItems: 'center',
	},
	versionText: {
		color: Colors.grey,
		fontSize: 22,
		marginBottom: 10,
	},
	logoutButton: {
		width: '100%',
		backgroundColor: Colors.mainColor,
	},
});
