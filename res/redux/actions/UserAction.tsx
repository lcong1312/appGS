import Types from '../types';

const loginSucess = (payload: any) => ({
  type: Types.LOGIN_SUCCESS,
  payload
});

const clearUser = () => ({
  type: Types.CLEAR_USER
});

const changeNickNameSuccess = (payload: any) => ({
  type: Types.CHANGE_NICKNAME_SUCCESS,
  payload
});

const changeTopicFilter = (payload: any) => ({
  type: Types.TOPIC_FILTER_CHANGED,
  payload
});

const updateAccessToken = (payload: any) => ({
  type: Types.UPDATE_ACCESS_TOKEN,
  payload
});

export {
  loginSucess,
  clearUser,
  changeNickNameSuccess,
  changeTopicFilter,
  updateAccessToken
}