import { store } from '../redux/store';
import { updateAccessToken } from '../redux/actions/UserAction';
import { clearUser } from '../redux/actions/UserAction';
import UserApi from './user';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import NavigationService from '../services/NavigationService';

let isRefreshing = false;
let failedQueue: any[] = [];
let sessionExpiredAlertShown = false;

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

const showSessionExpiredAlert = () => {
  if (sessionExpiredAlertShown) {
    return;
  }

  sessionExpiredAlertShown = true;
  Alert.alert(
    'Thông báo',
    'Phiên bản đăng nhập hết hạn. Vui lòng đăng nhập lại.',
    [
      {
        text: 'OK',
        onPress: () => {
          sessionExpiredAlertShown = false;
          NavigationService.navigate('AuthStack');
        },
      },
    ],
    { cancelable: false }
  );
};

const handleSessionExpired = async () => {
  await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
  store.dispatch(clearUser());
  showSessionExpiredAlert();
};

export const setupInterceptors = (axiosInstance: any) => {
  // Request interceptor - Thêm token vào header
  axiosInstance.interceptors.request.use(
    (config: any) => {
      const state = store.getState();
      const token = state.user?.accessToken;

      const isAuthEndpoint = config.url?.includes('/TokenAuth/Authenticate') ||
        config.url?.includes('/TokenAuth/RefreshToken');

      if (!isAuthEndpoint && token && !config.headers?.Authorization) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor - Xử lý token hết hạn
  axiosInstance.interceptors.response.use(
    (response: any) => {
      return response;
    },
    async (error: any) => {
      const originalRequest = error.config;

      // Kiểm tra nếu lỗi 401 và chưa retry
      if (error.response?.status === 401 && !originalRequest._retry) {
        // Không retry cho các endpoint login/refresh
        if (originalRequest.url?.includes('/TokenAuth/Authenticate') || 
            originalRequest.url?.includes('/TokenAuth/RefreshToken')) {
          return Promise.reject(error);
        }

        if (isRefreshing) {
          // Nếu đang refresh, đợi trong queue
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return axiosInstance(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const state = store.getState();
        let refreshToken = state.user?.refreshToken;

        if (!refreshToken) {
          refreshToken = await AsyncStorage.getItem('refreshToken');
        }

        if (!refreshToken) {
          processQueue(error, null);
          await handleSessionExpired();
          isRefreshing = false;
          return Promise.reject(error);
        }

        try {
          const response = await UserApi.refreshToken(refreshToken);
          
          if (response.data?.result?.accessToken) {
            const newAccessToken = response.data.result.accessToken;
            const newRefreshToken = response.data.result.refreshToken || refreshToken;

            // Update tokens in Redux store
            store.dispatch(updateAccessToken({
              accessToken: newAccessToken,
              refreshToken: newRefreshToken
            }));

            // Persist tokens in AsyncStorage
            await AsyncStorage.multiSet([
              ['accessToken', newAccessToken],
              ['refreshToken', newRefreshToken],
            ]);

            // Update token for original request
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            // Process queue
            processQueue(null, newAccessToken);

            isRefreshing = false;

            // Retry request gốc với token mới
            return axiosInstance(originalRequest);
          } else {
            throw new Error('Invalid refresh token response');
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          await handleSessionExpired();
          isRefreshing = false;
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};
