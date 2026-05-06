import AsyncStorage from '@react-native-async-storage/async-storage';

const ReduxPersist = {
  active: true,
  reducerVersion: '1.0', // Tăng version để handle migration
  storeConfig: {
    key: 'primary',
    storage: AsyncStorage,
    whitelist: ['user'],
    blacklist: [], // Có thể blacklist các state không cần persist
    transforms: [], // Có thể thêm transforms để encrypt sensitive data
    debug: __DEV__, // Enable debug mode in development
    serialize: true,
    deserialize: true,
    // Thêm error handling
    writeFailHandler: (error) => {
      // Có thể clear storage nếu cần
    },
    readFailHandler: (error) => {
      // Có thể clear storage nếu cần
    }
  },
  // Thêm migration config
  migrations: {
    '1.0': (state) => {
      // Migration logic nếu cần
      return state;
    }
  }
};

export default ReduxPersist;
