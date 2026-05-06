import appApi from './appApi';

// Giữ compatibility cho import cũ, dùng lại appApi để tránh trùng code.
export default {
  getTN: appApi.getBuildings,
  GetKhoiNha: appApi.getBuildingBlocks,
  GetThietBiTheoKhoiNha: appApi.getDevicesByBlockName,
  GetUser: appApi.getUserForEdit,
  GetNotifi: appApi.getNotifications,
  ReadNotifi: appApi.setNotificationAsRead,
  CreateSensorHistory: appApi.createSensorHistory,
  UpdateNmThietBi: appApi.updateNmThietBi,
  GetCauHinhDuAn: appApi.getProjectConfig,
};
