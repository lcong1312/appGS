import { StyleSheet, Dimensions } from 'react-native';
import { Colors } from '../../themes';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  icon: {
    flex: 1
  },
  item: {
    width: '100%',
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: '#DEDDDF',
    flexDirection: 'row',
    paddingVertical: 10
  },
  wrapIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: '#DEDDDF'
  },
  itemTitle: {
    fontWeight: 'bold',
    fontSize: 18
  },
  itemDes: {
    fontSize: 16,
    marginTop: 4,
  },
  itemTime: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  wrapTitle: { 
    flex: 1,
    marginLeft: 10, 
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#DEDDDF',
    backgroundColor: Colors.white,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.mainColor,
  },
  tabText: {
    fontSize: 16,
    color: '#666',
  },
  tabTextActive: {
    color: Colors.mainColor,
    fontWeight: 'bold',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdropTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalWrapper: {
    width: '90%',
    maxHeight: '75%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: Colors.white,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.mainColor,
    flex: 1,
    marginRight: 10,
  },
  modalCloseButton: {
    padding: 5,
  },
  modalContent: {
    flex: 1,
    minHeight: 300,
  },
  modalWebView: {
    flex: 1,
  },
  modalTextContent: {
    flex: 1,
    padding: 15,
  },
  modalLinkText: {
    fontSize: 12,
    color: Colors.mainColor,
    marginBottom: 10,
  },
  modalLinkButton: {
    backgroundColor: Colors.mainColor,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  modalLinkButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContentText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  modalNoContent: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
});
