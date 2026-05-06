import { takeLatest, put } from 'redux-saga/effects';
import Types from '../redux/types';
import mqttService from '../services/mqttService';

function* handleLoginSuccess() {
  // kết nối MQTT nền
  mqttService.connect();
}

function* handleClearUser() {
  // ngắt khi logout
  mqttService.disconnect();
}

export default function* mqttSaga() {
  yield takeLatest(Types.LOGIN_SUCCESS, handleLoginSuccess);
  yield takeLatest(Types.CLEAR_USER, handleClearUser);
}
