import Types from '../types';

type actionType = {
  type: string,
  payload?: any
}

const initState = {
  //result: true,
  accessToken: '',
  refreshToken: '',
  userId: 0,
  token: '',
  fcmToken: '',
  canho: 6,
  MaTN: 3,
  MaSoCanHo: '',
  LoaiTaiKhoan: 1,
  TenTaiKhoan: '',
  SoDienThoai: '',
  idTaikhoan: 0,
  nickName: '',
  topicFilter: '',
  tenantId: ''
}

const UserReducers = (state = initState, action: actionType) => {
  const { type, payload } = action;
  switch (type) {
    case Types.LOGIN_SUCCESS:
      return {
        ...state,
        result: payload.result,
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
        userId: payload.userId,
        token: payload.token,
        fcmToken: payload.fcmToken,
        canho: payload.canho,
        MaTN: payload.MaTN,
        MaSoCanHo: payload.MaSoCanHo,
        LoaiTaiKhoan: payload.LoaiTaiKhoan,
        TenTaiKhoan: payload.TenTaiKhoan,
        SoDienThoai: payload.SoDienThoai,
        idTaikhoan: payload.idTaikhoan,
        nickName: payload.NickName,
        tenantId: payload.tenantId,
      };
    case Types.UPDATE_ACCESS_TOKEN:
      return {
        ...state,
        accessToken: payload.accessToken,
        refreshToken: payload.refreshToken,
      };
    case Types.CLEAR_USER: return {
      ...state,
      ...initState
    };
    case Types.CHANGE_NICKNAME_SUCCESS: return {
      ...state,
      nickName: payload.nickName
    };
    case Types.TOPIC_FILTER_CHANGED: return {
      ...state,
      topicFilter: payload.filterText
    }

    default: return state;
  }
}

export default UserReducers;