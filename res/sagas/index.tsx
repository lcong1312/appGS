import { all } from 'redux-saga/effects';
import mqttSaga from './mqttSaga';

export default function* root() {
  yield all([
    mqttSaga(),
  ]);
}
