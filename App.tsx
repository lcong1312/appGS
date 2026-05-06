import React from 'react';
import { Provider } from 'react-redux';
import { store, persistor } from './res/redux/store';
import { PersistGate } from 'redux-persist/integration/react';
import AppNavigation from './res/navigation/AppNavigation';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import NavigationService from './res/services/NavigationService';

const App = () => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppNavigation
          ref={(navigatorRef: any) => {
            if (navigatorRef) {
              NavigationService.setTopLevelNavigator(navigatorRef);
            }
          }}
        />
      </PersistGate>
    </Provider>
  </GestureHandlerRootView>
);

export default App;
