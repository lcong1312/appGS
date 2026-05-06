import client from './configAPI';

export default {
  getTenantId(tenancyInput: string | { tenancyName: string }) {
    const tenancyName =
      typeof tenancyInput === 'string'
        ? tenancyInput
        : tenancyInput?.tenancyName ?? '';
    const url = '/api/services/app/Account/IsTenantAvailable';
    return client.post(
      url,
      { tenancyName },
      {
        apiName: 'getTenantId',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        withCredentials: false,
      },
    );
  },

  login(params: { userNameOrEmailAddress: string; password: string; tenantId: string | number }) {
    const url = '/api/TokenAuth/Authenticate';
    return client.post(
      url,
      {
        userNameOrEmailAddress: params.userNameOrEmailAddress,
        password: params.password,
      },
      {
        apiName: 'login',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/plain',
          'X-XSRF-TOKEN': 'null',
          'Abp.TenantId': String(params.tenantId),
        },
        withCredentials: false,
      },
    );
  },

  refreshToken(refreshToken: string) {
    const url = '/api/TokenAuth/RefreshToken';
    return client.post(
      url,
      { refreshToken },
      {
        apiName: 'refreshToken',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/plain',
        },
        withCredentials: false,
      },
    );
  },

  getBuildings(userId: number, tenantId: number) {
    const url = `/api/services/app/TnToaNhas/GetAllToaNhaForTableDropdown?UserId=${userId}&TenantId=${tenantId}`;
    return client.get(url, {
      apiName: 'getBuildings',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': '',
      },
      withCredentials: false,
    });
  },

  getBuildingBlocks(toaNhaId: string, xsrfToken = '') {
    const encodedToaNhaId = encodeURIComponent(toaNhaId);
    const url = `/api/services/app/TnKhoiNhas/GetAll?ToaNhaId=${encodedToaNhaId}`;
    return client.get(url, {
      apiName: 'getBuildingBlocks',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': xsrfToken,
      },
      withCredentials: false,
    });
  },

  getDevicesByBlockName(blockName: string, xsrfToken = '') {
    const encodedBlockName = encodeURIComponent(blockName);
    const url = `/api/services/app/NM_ThietBis/GetAll?TnKhoiNhaTenKnFilter=${encodedBlockName}`;
    return client.get(url, {
      apiName: 'getDevicesByBlockName',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': xsrfToken,
      },
      withCredentials: false,
    });
  },

  getUserForEdit(id: number) {
    const url = `/api/services/app/User/GetUserForEdit?Id=${id}`;
    return client.get(url, {
      apiName: 'getUserForEdit',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': '',
      },
      withCredentials: false,
    });
  },

  getNotifications() {
    const url = '/api/services/app/Notification/GetUserNotifications';
    return client.get(url, {
      apiName: 'getNotifications',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': '',
      },
      withCredentials: false,
    });
  },

  setNotificationAsRead(id: string) {
    const url = '/api/services/app/Notification/SetNotificationAsRead';
    return client.post(
      url,
      { id },
      {
        apiName: 'setNotificationAsRead',
        headers: {
          accept: 'text/plain',
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': '',
        },
        withCredentials: false,
      },
    );
  },

  createSensorHistory(params: {
    loai: 'get' | 'set' | string;
    mmin: number;
    mmax: number;
    giaTri: number;
    maTB: string;
    nM_ThietBiId: string;
    id?: string;
  }) {
    const url = '/api/services/app/NM_LichSuSensors/CreateOrEdit';
    return client.post(
      url,
      {
        loai: params.loai,
        mmin: params.mmin,
        mmax: params.mmax,
        giaTri: params.giaTri,
        maTB: params.maTB,
        nM_ThietBiId: params.nM_ThietBiId,
        id: params.id ?? '',
      },
      {
        apiName: 'createSensorHistory',
        headers: {
          accept: 'text/plain',
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': 'null',
        },
        withCredentials: false,
      },
    );
  },

  updateNmThietBi(params: {
    id: string;
    maTB: string;
    tenTB: string;
    moTa: string;
    donVi: string;
    giaTri: number;
    mmin: number;
    mmax: number;
    ofset: number;
    isCanhBao: boolean | string;
    tnKhoiNhaId: string;
    idKhoiNha?: string;
    nM_PhanLoaiTBId: string;
  }) {
    const url = '/api/services/app/NM_ThietBis/CreateOrEdit';
    return client.post(
      url,
      {
        id: params.id,
        maTB: params.maTB,
        tenTB: params.tenTB,
        moTa: params.moTa,
        donVi: params.donVi,
        giaTri: params.giaTri,
        mmin: params.mmin,
        mmax: params.mmax,
        ofset: params.ofset,
        isCanhBao: String(params.isCanhBao),
        tnKhoiNhaId: params.tnKhoiNhaId,
        idKhoiNha: params.idKhoiNha ?? params.tnKhoiNhaId,
        nM_PhanLoaiTBId: params.nM_PhanLoaiTBId,
      },
      {
        apiName: 'updateNmThietBi',
        headers: {
          accept: 'text/plain',
          'Content-Type': 'application/json',
          'X-XSRF-TOKEN': 'null',
        },
        withCredentials: false,
      },
    );
  },

  // Cấu hình dự án theo tòa nhà
  getProjectConfig(TnToaNhaTenTnFilter: string, accessToken: string) {
    const encodedFilter = encodeURIComponent(TnToaNhaTenTnFilter);
    const url = `/api/services/app/TnCauHinhDuAns/GetAll?TnToaNhaTenTnFilter=${encodedFilter}`;
    return client.get(url, {
      apiName: 'getProjectConfig',
      headers: {
        accept: 'text/plain',
        'X-XSRF-TOKEN': '',
        Authorization: `Bearer ${accessToken}`,
      },
      withCredentials: false,
    });
  },
};
