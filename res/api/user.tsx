import appApi from './appApi';

// Giữ compatibility cho các import cũ: ánh xạ sang appApi.
export default {
  getTenant: appApi.getTenantId,
  login: appApi.login,
  refreshToken: appApi.refreshToken,
};
