import { StyleSheet } from 'react-native';
import Colors from '../../themes/Colors';

export default StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
    },
    starRatingLine: {
        // flex: 1,
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        // borderWidth: 1,
        // borderColor: Colors.colorBoder,
        // backgroundColor: Colors.grey
    },
    starRatingTittle: {
        fontSize: 17,
        fontWeight: 'bold',
        alignSelf: 'center',
    },
    starRatingContext: {
        backgroundColor: '#fff',
    },
    stars: {
        display: 'flex',
        flexDirection: 'row',
    },
    starUnselected: {
        color: Colors.colorBoder,
    },
    starSelected: {
        color: Colors.mainColor,
    }
});
