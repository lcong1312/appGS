import axios from 'axios';
import AppConfig from '../config/AppConfig';
import DebugConfig from '../config/DebugConfig';
import curlirize from 'axios-curlirize';
import { setupInterceptors } from './tokenManager';

const apiLogRequest = (apiName, axiosRequest) => {
  console.group
    && console.group(
      '%cAPI Request',
      'color:white;font-weight:bold;background:#0194ff;padding:2px 6px',
      apiName
    );
  console.log('HTTP Method\t\t', axiosRequest.method.toUpperCase());
  axiosRequest.data &&

  console.groupEnd && console.groupEnd();
};

const apiLogResponse = (apiName, axiosResponse) => {
  console.group
    && console.group(
      '%cAPI Response',
      'color:white;font-weight:bold;background:green;padding:2px 6px',
      apiName
    );
  console.log('HTTP Method\t\t', axiosResponse.config.method.toUpperCase());
  axiosResponse.config.data
    &&
  axiosResponse.data &&

  console.groupEnd && console.groupEnd();
};

const apiLogError = (apiName, error) => {
  console.group
    && console.group(
      '%cAPI Response',
      'color:white;font-weight:bold;background:red;padding:2px 6px',
      apiName
    );
  console.log('HTTP Method\t\t', error.config.method.toUpperCase());
  error
    && error.config.data
    &&
  error && error.data &&

  console.groupEnd && console.groupEnd();
};

const client = axios.create(AppConfig.axios);
if (__DEV__) {
  curlirize(client);
}

// Setup interceptors để tự động refresh token
setupInterceptors(client);

// if (DebugConfig.logging) {
//   client.interceptors.request.use((request) => {
//     const apiName = request.apiName || 'UNKNOWN';
//     apiLogRequest(apiName, request);
//     return request;
//   }, (error) => {
//
//     return error;
//   });

//   client.interceptors.response.use((response) => {
//     const apiName = response.config.apiName || 'UNKNOWN';
//     apiLogResponse(apiName, response);
//     return response;
//   }, (error) => {
//     if (error.response) {
//       const apiName = error.config.apiName || 'UNKNOWN';
//       apiLogError(apiName, error.response);
//     } else if (error.request) {
//       const apiName = error.config.headers.X_HEADER_API_LOG || 'UNKNOWN';
//       apiLogError(apiName, error.request);
//     } else {
//
//     }
//     throw error;
//   });
// }

const myClient = {
  post(endpoint, mParams, config) {
    return client.post(endpoint, mParams, config);
  },
  put(endpoint, mParams, config) {
    return client.put(endpoint, mParams, config);
  },
  get(endpoint, config) {
    return client.get(endpoint, config);
  },
  delete(endpoint, config) {
    return client.delete(endpoint, config);
  }
};

export default myClient;
