import { createStore, applyMiddleware } from 'redux';
import reducers from '../reducers';
import rootSaga from '../../sagas';
import createSagaMiddleware from 'redux-saga';
import ReduxPersist from '../../config/ReduxPersist';
import { persistStore, persistReducer } from 'redux-persist';

const persistedReducer = persistReducer(ReduxPersist.storeConfig, reducers);
const sagaMiddleware = createSagaMiddleware();
const store = createStore(persistedReducer, applyMiddleware(sagaMiddleware));
const persistor = persistStore(store);
sagaMiddleware.run(rootSaga);

export {
  store,
  persistor
};