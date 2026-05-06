import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon5 from 'react-native-vector-icons/FontAwesome5';
import { Picker } from '@react-native-picker/picker';
import { useDispatch, useSelector } from 'react-redux';
import styles from './HomeScreen.style';
import { Logo } from '../../assets';
import MyStatusBar from '../../components/MyStatusBar';
import Loading from '../../components/Loading';
import Api from '../../api/home';
import { Colors } from '../../themes';
import { clearUser } from '../../redux/actions/UserAction';
import PopupInformation from '../../components/PopupInformation';
import EventBus from '../../services/EventBus';
import { MQTT_CONFIG_RESPONSE, MQTT_DEVICE_UPDATE, SHOW_POPUP_INFORMATION } from '../../constants';
import mqttService from '../../services/mqttService';

type BuildingItem = {
  id: string | number;
  tenTn: string;
};

type BuildingBlock = {
  id: string;
  name: string;
};

type DeviceCard = {
  id: string;
  mqttId: string;
  sensorId: string;
  maTB: string;
  name: string;
  moTa: string;
  unit: string;
  value: number | null;
  min: number | null;
  max: number | null;
  offset: number | null;
  typeName: string;
  blockName: string;
  tnKhoiNhaId: string;
  nM_PhanLoaiTBId: string;
  isCanhBao: boolean;
  isAlert: boolean;
  accentColor: string;
  softColor: string;
};

type MqttDeviceUpdate = {
  id: string;
  topic: string;
  value: number | null;
  min: number | null;
  max: number | null;
  sensorValues: Record<string, number>;
  raw: any;
};

type MqttConfigResponse = {
  deviceId: string;
  topic: string;
  configType: 'sensor' | 'hvac' | '';
  sensorId: string;
  action: 'get' | 'set' | '';
  minAlarm: number | null;
  maxAlarm: number | null;
  offset: number | null;
  alarmEnabled: boolean | null;
  mode: 'auto' | 'manual' | '';
  cyclicalTime: string | null;
  upperThreshold: number | null;
  lowerThreshold: number | null;
  quantity: string | null;
  isSuccess: boolean | null;
  raw: any;
  rawText: string;
};

type PendingConfigResponseRequest = {
  requestId: number;
  mqttDeviceId: string;
  sensorId: string;
  action: 'get' | 'set';
  configType: 'sensor' | 'hvac';
  resolve: (payload: MqttConfigResponse) => void;
  reject: (error: Error) => void;
  timeoutRef: ReturnType<typeof setTimeout>;
};

type BlockSection = {
  id: string;
  name: string;
  totalDevices: number;
  alertCount: number;
  normalCount: number;
  devices: DeviceCard[];
};

type Props = { navigation: any };

const normalizeListResult = (payload: any) => {
  const result = payload?.data?.result ?? payload?.result ?? payload;

  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.items)) {
    return result.items;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  return [];
};

const toNumber = (value: any): number | null => {
  if (value == null || value === '') {
    return null;
  }

  const nextValue = Number(value);
  return Number.isFinite(nextValue) ? nextValue : null;
};

const toBoolean = (value: any) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }

  return Boolean(value);
};

const normalizeMqttId = (value: any) => String(value ?? '').trim();
const normalizeSensorId = (value: any) => String(value ?? '').trim();
const normalizeTextKey = (value: any) => String(value ?? '')
  .normalize('NFD')
  .replace(/[đĐ]/g, 'd')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/\s+/g, '')
  .toLowerCase();
const toSafeNumber = (value: number | null) => (value == null ? 0 : value);
const toStringNumber = (value: number | null) => (value == null ? '0' : String(value));
const normalizeHvacMode = (
  value: any,
  fallback: 'auto' | 'manual' = 'auto',
): 'auto' | 'manual' => {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'auto' || normalized === 'manual') {
    return normalized;
  }

  return fallback;
};
const NORMAL_DEVICE_ACCENT_COLOR = '#10b981';
const NORMAL_DEVICE_SOFT_COLOR = '#ecfdf5';
const isHvacTypeName = (value: any) => {
  const normalizedTypeName = normalizeTextKey(value);
  return normalizedTypeName.includes('dieuhoa') || normalizedTypeName.includes('hvac');
};
const isHvacDevice = (device: DeviceCard | null | undefined) => isHvacTypeName(device?.typeName);
const hasDetailedSensorConfigResponse = (payload: MqttConfigResponse | null | undefined) => (
  payload?.configType === 'sensor'
  && (
    payload?.minAlarm != null
    || payload?.maxAlarm != null
    || payload?.offset != null
    || payload?.alarmEnabled != null
    || Boolean(payload?.action)
  )
);
const hasDetailedHvacConfigResponse = (payload: MqttConfigResponse | null | undefined) => (
  payload?.configType === 'hvac'
  && (
    payload?.upperThreshold != null
    || payload?.lowerThreshold != null
    || payload?.cyclicalTime != null
    || payload?.quantity != null
    || Boolean(payload?.mode)
    || Boolean(payload?.action)
  )
);

const isGetConfigResponse = (
  payload: MqttConfigResponse | null | undefined,
  sensorId: string,
  configType: 'sensor' | 'hvac',
) => {
  if (!payload) {
    return false;
  }

  if (configType === 'hvac') {
    return hasDetailedHvacConfigResponse(payload);
  }

  if (!hasDetailedSensorConfigResponse(payload)) {
    return false;
  }

  return payload.sensorId === sensorId;
};

const isSetConfigResponse = (payload: MqttConfigResponse | null | undefined) => (
  payload?.isSuccess != null
);

const isMatchingConfigResponse = (
  payload: MqttConfigResponse | null | undefined,
  mqttDeviceId: string,
  sensorId: string,
  action: 'get' | 'set',
  configType: 'sensor' | 'hvac',
) => {
  if (!payload || payload.deviceId !== mqttDeviceId || payload.configType !== configType) {
    return false;
  }

  if (action === 'get') {
    return isGetConfigResponse(payload, sensorId, configType);
  }

  return isSetConfigResponse(payload);
};

const calculateDeviceAlert = (
  value: number | null,
  min: number | null,
  max: number | null,
  isCanhBao: boolean,
) => {
  if (!isCanhBao || value == null) {
    return false;
  }

  return (min != null && value < min) || (max != null && value > max);
};

const formatValue = (value: number | null) => {
  if (value == null) {
    return '--';
  }

  if (Number.isInteger(value)) {
    return String(value);
  }

  return value.toFixed(1).replace(/\.0$/, '');
};

const formatRange = (min: number | null, max: number | null, unit: string) => {
  if (min == null && max == null) {
    return 'Ngưỡng: Đang cập nhật';
  }

  const rangeValue = [min != null ? formatValue(min) : '?', max != null ? formatValue(max) : '?'].join('-');
  return `Ngưỡng: ${rangeValue}${unit || ''}`;
};

const getDevicePresentation = (name: string, typeName: string, unit: string) => {
  const keyword = `${name} ${typeName} ${unit}`.toLowerCase();
  const normalizedUnit = unit.trim().toLowerCase();

  if (normalizedUnit === 'c' || normalizedUnit === '\u00b0c' || keyword.includes('nhiet')) {
    return { accentColor: '#0ea5e9', softColor: '#e0f2fe' };
  }

  if (normalizedUnit === '%rh' || keyword.includes('do am') || keyword.includes('humidity')) {
    return { accentColor: '#10b981', softColor: '#dcfce7' };
  }

  if (normalizedUnit === 'v' || keyword.includes('dien ap') || keyword.includes('volt')) {
    return { accentColor: '#f59e0b', softColor: '#fef3c7' };
  }

  if (normalizedUnit === 'a' || keyword.includes('dong dien') || keyword.includes('amp')) {
    return { accentColor: '#7c3aed', softColor: '#ede9fe' };
  }

  return { accentColor: Colors.mainColor, softColor: '#dcfce7' };
};

const normalizeBuildingBlock = (item: any, index: number): BuildingBlock | null => {
  const rawBlock = item?.tnKhoiNha ?? item;
  const id = rawBlock?.id ?? item?.id ?? item?.tnKhoiNhaId ?? `block-${index}`;
  const name =
    rawBlock?.tenKn ??
    rawBlock?.TenKn ??
    item?.tenKn ??
    item?.tnKhoiNhaTenKn ??
    item?.name ??
    '';

  if (!name) {
    return null;
  }

  return {
    id: String(id),
    name: String(name),
  };
};

const normalizeDevice = (
  item: any,
  index: number,
  fallbackBlockName: string,
  fallbackBlockId = '',
): DeviceCard | null => {
  const device = item?.nM_ThietBi ?? item;
  const value = toNumber(device?.giaTri);
  const min = toNumber(device?.mmin);
  const max = toNumber(device?.mmax);
  const offset = toNumber(device?.ofset ?? device?.offset);
  const isCanhBao = toBoolean(device?.isCanhBao);
  const mqttId = normalizeMqttId(device?.moTa ?? item?.moTa);
  const maTB = normalizeSensorId(device?.maTB ?? item?.maTB);
  const sensorId = maTB;
  const isAlert = calculateDeviceAlert(value, min, max, isCanhBao);
  const name = String(device?.tenTB ?? item?.tenTB ?? 'Thiết bị');
  const typeName = String(item?.nM_PhanLoaiTBTenLoai ?? item?.nM_PhanLoaiTB?.tenLoai ?? 'Cảm biến');
  const { accentColor, softColor } = getDevicePresentation(name, typeName, String(device?.donVi ?? ''));
  const tnKhoiNhaId = String(
    device?.tnKhoiNhaId
    ?? item?.tnKhoiNhaId
    ?? device?.idKhoiNha
    ?? item?.idKhoiNha
    ?? fallbackBlockId
    ?? '',
  );
  const nM_PhanLoaiTBId = String(device?.nM_PhanLoaiTBId ?? item?.nM_PhanLoaiTBId ?? '');

  return {
    id: String(device?.id ?? item?.id ?? `${fallbackBlockName}-${index}`),
    mqttId,
    sensorId,
    maTB,
    name,
    moTa: String(device?.moTa ?? item?.moTa ?? ''),
    unit: String(device?.donVi ?? ''),
    value,
    min,
    max,
    offset,
    typeName,
    blockName: String(item?.tnKhoiNhaTenKn ?? fallbackBlockName),
    tnKhoiNhaId,
    nM_PhanLoaiTBId,
    isCanhBao,
    isAlert,
    accentColor,
    softColor,
  };
};

const HomeScreen = ({ navigation }: Props) => {
  const [isLoading, setLoading] = useState(false);
  const [isSectionLoading, setSectionLoading] = useState(false);
  const [isRefreshing, setRefreshing] = useState(false);
  const [apartment, setApartment] = useState<any>(null);
  const [buildingList, setBuildingList] = useState<BuildingItem[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [blockSections, setBlockSections] = useState<BlockSection[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceCard | null>(null);
  const [isDeviceModalVisible, setDeviceModalVisible] = useState(false);
  const [isHvacModalVisible, setHvacModalVisible] = useState(false);
  const [isSubmittingDeviceAction, setSubmittingDeviceAction] = useState(false);
  const [modalMin, setModalMin] = useState('0');
  const [modalMax, setModalMax] = useState('0');
  const [modalOffset, setModalOffset] = useState('0');
  const [modalIsCanhBao, setModalIsCanhBao] = useState(true);
  const [hvacMode, setHvacMode] = useState<'auto' | 'manual'>('auto');
  const [hvacCyclicalTime, setHvacCyclicalTime] = useState('0');
  const [hvacUpperThreshold, setHvacUpperThreshold] = useState('0');
  const [hvacLowerThreshold, setHvacLowerThreshold] = useState('0');
  const [hvacQuantity, setHvacQuantity] = useState('');
  const alertPulseAnim = useRef(new Animated.Value(0)).current;
  const pendingConfigResponseRequestsRef = useRef<PendingConfigResponseRequest[]>([]);
  const pendingConfigResponseRequestIdRef = useRef(0);
  const hvacConfigCacheRef = useRef<Record<string, {
    mode: 'auto' | 'manual';
    cyclicalTime: string;
    upperThreshold: string;
    lowerThreshold: string;
    quantity: string;
  }>>({});

  const dispatch = useDispatch();
  const { userId, tenantId, nickName } = useSelector((state: any) => state.user);

  useEffect(() => {
    _initData();
  }, []);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(alertPulseAnim, {
          toValue: 1,
          duration: 520,
          useNativeDriver: true,
        }),
        Animated.timing(alertPulseAnim, {
          toValue: 0,
          duration: 520,
          useNativeDriver: true,
        }),
      ]),
    );

    pulseLoop.start();
    return () => {
      pulseLoop.stop();
    };
  }, [alertPulseAnim]);

  useEffect(() => {
    const onMqttUpdate = (payload: MqttDeviceUpdate) => {
      const mqttId = normalizeMqttId(payload?.id);
      if (!mqttId) {
        return;
      }

      const hasSensorValues = Object.keys(payload?.sensorValues || {}).length > 0;

      setBlockSections((prevSections) => {
        let hasChanges = false;

        const nextSections = prevSections.map((section) => {
          let sectionChanged = false;

          const nextDevices = section.devices.map((device) => {
            if (device.mqttId !== mqttId) {
              return device;
            }

            let nextValue = device.value;

            if (hasSensorValues) {
              const sensorId = normalizeSensorId(device.sensorId);
              if (sensorId && Object.prototype.hasOwnProperty.call(payload.sensorValues, sensorId)) {
                nextValue = payload.sensorValues[sensorId];
              }
            } else if (payload.value != null) {
              nextValue = payload.value;
            }
            const nextMin = payload.min != null ? payload.min : device.min;
            const nextMax = payload.max != null ? payload.max : device.max;
            const nextAlert = calculateDeviceAlert(nextValue, nextMin, nextMax, device.isCanhBao);

            if (
              nextValue === device.value
              && nextMin === device.min
              && nextMax === device.max
              && nextAlert === device.isAlert
            ) {
              return device;
            }

            sectionChanged = true;
            return {
              ...device,
              value: nextValue,
              min: nextMin,
              max: nextMax,
              isAlert: nextAlert,
            };
          });

          if (!sectionChanged) {
            return section;
          }

          hasChanges = true;
          const alertCount = nextDevices.filter((device) => device.isAlert).length;
          return {
            ...section,
            devices: nextDevices,
            alertCount,
            normalCount: nextDevices.length - alertCount,
          };
        });

        return hasChanges ? nextSections : prevSections;
      });
    };

    EventBus.addListener(MQTT_DEVICE_UPDATE, onMqttUpdate);
    return () => {
      EventBus.removeListener(onMqttUpdate);
    };
  }, []);

  useEffect(() => {
    const onConfigResponse = (payload: MqttConfigResponse) => {
      if (!payload?.deviceId) {
        return;
      }

      const matchedRequests = pendingConfigResponseRequestsRef.current.filter((request) => (
        isMatchingConfigResponse(
          payload,
          request.mqttDeviceId,
          request.sensorId,
          request.action,
          request.configType,
        )
      ));

      if (!matchedRequests.length) {
        return;
      }

      matchedRequests.forEach((request) => {
        clearTimeout(request.timeoutRef);
        request.resolve(payload);
      });

      const matchedRequestIds = new Set(matchedRequests.map((request) => request.requestId));
      pendingConfigResponseRequestsRef.current = pendingConfigResponseRequestsRef.current
        .filter((request) => !matchedRequestIds.has(request.requestId));
    };

    EventBus.addListener(MQTT_CONFIG_RESPONSE, onConfigResponse);
    return () => {
      EventBus.removeListener(onConfigResponse);
      pendingConfigResponseRequestsRef.current.forEach((request) => {
        clearTimeout(request.timeoutRef);
      });
      pendingConfigResponseRequestsRef.current = [];
    };
  }, []);

  const _syncMqttSubscriptions = (sections: BlockSection[]) => {
    const ids = sections
      .flatMap((section) => section.devices.map((device) => device.mqttId))
      .map(normalizeMqttId)
      .filter(Boolean);

    mqttService.syncDeviceTopics(ids);
  };

  const _resetHvacModalState = () => {
    setHvacMode('auto');
    setHvacCyclicalTime('0');
    setHvacUpperThreshold('0');
    setHvacLowerThreshold('0');
    setHvacQuantity('');
  };

  const _cacheHvacConfig = (
    deviceId: string,
    config: {
      mode: 'auto' | 'manual';
      cyclicalTime: string;
      upperThreshold: string;
      lowerThreshold: string;
      quantity: string;
    },
  ) => {
    hvacConfigCacheRef.current[deviceId] = config;
  };

  const _openDeviceModal = (device: DeviceCard) => {
    const mqttDeviceId = normalizeMqttId(device.mqttId || device.moTa);

    if (mqttDeviceId) {
      mqttService.ensureDeviceTopics([mqttDeviceId]);
    }

    setSelectedDevice(device);

    if (isHvacDevice(device)) {
      const cachedHvacConfig = hvacConfigCacheRef.current[device.id];

      setDeviceModalVisible(false);
      setHvacMode(cachedHvacConfig?.mode ?? 'auto');
      setHvacCyclicalTime(cachedHvacConfig?.cyclicalTime ?? '0');
      setHvacUpperThreshold(cachedHvacConfig?.upperThreshold ?? toStringNumber(device.max));
      setHvacLowerThreshold(cachedHvacConfig?.lowerThreshold ?? toStringNumber(device.min));
      setHvacQuantity(cachedHvacConfig?.quantity ?? '');
      setHvacModalVisible(true);
      return;
    }

    setHvacModalVisible(false);
    setModalMin(toStringNumber(device.min));
    setModalMax(toStringNumber(device.max));
    setModalOffset(toStringNumber(device.offset));
    setModalIsCanhBao(device.isCanhBao);
    setDeviceModalVisible(true);
  };

  const _closeDeviceModal = (force = false) => {
    if (isSubmittingDeviceAction && !force) {
      return;
    }

    setDeviceModalVisible(false);
    setSelectedDevice(null);
    setModalMin('0');
    setModalMax('0');
    setModalOffset('0');
    setModalIsCanhBao(true);
  };

  const _closeHvacModal = (force = false) => {
    if (isSubmittingDeviceAction && !force) {
      return;
    }

    setHvacModalVisible(false);
    setSelectedDevice(null);
    _resetHvacModalState();
  };

  const _parseModalNumber = (textValue: string, fallback: number | null) => {
    if (String(textValue ?? '').trim() === '') {
      return 0;
    }

    const nextValue = toNumber(textValue);
    return nextValue == null ? toSafeNumber(fallback) : nextValue;
  };

  const _waitForConfigResponse = (
    mqttDeviceId: string,
    sensorId: string,
    action: 'get' | 'set',
    configType: 'sensor' | 'hvac',
    timeoutMs = 10000,
  ) => new Promise<MqttConfigResponse>((resolve, reject) => {
    const normalizedDeviceId = normalizeMqttId(mqttDeviceId);
    const normalizedSensorId = normalizeSensorId(sensorId);
    const requestId = pendingConfigResponseRequestIdRef.current + 1;
    pendingConfigResponseRequestIdRef.current = requestId;

    pendingConfigResponseRequestsRef.current
      .filter((request) => (
        request.mqttDeviceId === normalizedDeviceId
        && request.configType === configType
      ))
      .forEach((request) => {
        clearTimeout(request.timeoutRef);
      });

    pendingConfigResponseRequestsRef.current = pendingConfigResponseRequestsRef.current
      .filter((request) => (
        request.mqttDeviceId !== normalizedDeviceId
        || request.configType !== configType
      ));

    const timeoutRef = setTimeout(() => {
      pendingConfigResponseRequestsRef.current = pendingConfigResponseRequestsRef.current
        .filter((request) => request.requestId !== requestId);
      reject(new Error(`Không nhận được phản hồi từ topic SRMS/${mqttDeviceId}/Config/Response`));
    }, timeoutMs);

    pendingConfigResponseRequestsRef.current.push({
      requestId,
      mqttDeviceId: normalizedDeviceId,
      sensorId: normalizedSensorId,
      action,
      configType,
      resolve,
      reject,
      timeoutRef,
    });
  });

  const _updateDeviceInState = (
    deviceId: string,
    updates: {
      min: number | null;
      max: number | null;
      offset: number | null;
      isCanhBao: boolean;
    },
  ) => {
    setBlockSections((prevSections) => prevSections.map((section) => {
      let sectionChanged = false;

      const nextDevices = section.devices.map((device) => {
        if (device.id !== deviceId) {
          return device;
        }

        sectionChanged = true;
        const nextMin = updates.min;
        const nextMax = updates.max;
        const nextOffset = updates.offset;
        const nextIsCanhBao = updates.isCanhBao;

        return {
          ...device,
          min: nextMin,
          max: nextMax,
          offset: nextOffset,
          isCanhBao: nextIsCanhBao,
          isAlert: calculateDeviceAlert(device.value, nextMin, nextMax, nextIsCanhBao),
        };
      });

      if (!sectionChanged) {
        return section;
      }

      const alertCount = nextDevices.filter((device) => device.isAlert).length;
      return {
        ...section,
        devices: nextDevices,
        alertCount,
        normalCount: nextDevices.length - alertCount,
      };
    }));

    setSelectedDevice((prevDevice) => {
      if (!prevDevice || prevDevice.id !== deviceId) {
        return prevDevice;
      }

      return {
        ...prevDevice,
        min: updates.min,
        max: updates.max,
        offset: updates.offset,
        isCanhBao: updates.isCanhBao,
        isAlert: calculateDeviceAlert(prevDevice.value, updates.min, updates.max, updates.isCanhBao),
      };
    });
  };

  const _createSensorHistory = async (
    device: DeviceCard,
    loai: 'get' | 'set',
    min: number | null,
    max: number | null,
    offset: number | null,
  ) => {
    await Api.CreateSensorHistory({
      loai,
      mmin: toSafeNumber(min),
      mmax: toSafeNumber(max),
      giaTri: toSafeNumber(offset),
      maTB: device.maTB || device.sensorId,
      nM_ThietBiId: device.id,
      id: '',
    });
  };

  const _onGetDevice = async () => {
    if (!selectedDevice) {
      return;
    }

    const sensorId = selectedDevice.maTB || selectedDevice.sensorId;
    const mqttDeviceId = selectedDevice.mqttId;

    setSubmittingDeviceAction(true);
    try {
      mqttService.ensureDeviceTopics([mqttDeviceId]);
      const responsePromise = _waitForConfigResponse(mqttDeviceId, sensorId, 'get', 'sensor');

      await mqttService.publishSensorConfigAction({
        deviceId: mqttDeviceId,
        sensorId,
        action: 'get',
      });

      const response = await responsePromise;
      if (response?.isSuccess === false) {
        throw new Error('Thiết bị từ chối trả cấu hình cảm biến');
      }

      const nextMin = response.minAlarm ?? selectedDevice.min;
      const nextMax = response.maxAlarm ?? selectedDevice.max;
      const nextOffset = response.offset ?? selectedDevice.offset;
      const nextIsCanhBao = response.alarmEnabled ?? selectedDevice.isCanhBao;

      setModalMin(toStringNumber(nextMin));
      setModalMax(toStringNumber(nextMax));
      setModalOffset(toStringNumber(nextOffset));
      setModalIsCanhBao(nextIsCanhBao);

      _updateDeviceInState(selectedDevice.id, {
        min: nextMin,
        max: nextMax,
        offset: nextOffset,
        isCanhBao: nextIsCanhBao,
      });

      await _createSensorHistory(selectedDevice, 'get', nextMin, nextMax, nextOffset);
    } catch (error: any) {
      Alert.alert('Đã có lỗi xảy ra', error?.message || 'Không lấy được cấu hình từ thiết bị');
    } finally {
      setSubmittingDeviceAction(false);
    }
  };

  const _onSetDevice = async () => {
    if (!selectedDevice) {
      return;
    }

    const sensorId = selectedDevice.maTB || selectedDevice.sensorId;
    const mqttDeviceId = selectedDevice.mqttId;
    const nextMin = _parseModalNumber(modalMin, selectedDevice.min);
    const nextMax = _parseModalNumber(modalMax, selectedDevice.max);
    const nextOffset = _parseModalNumber(modalOffset, selectedDevice.offset);

    if (nextMin != null && nextMax != null && nextMin > nextMax) {
      Alert.alert('Thông báo', 'Giá trị min không được lớn hơn max');
      return;
    }

    setSubmittingDeviceAction(true);
    try {
      mqttService.ensureDeviceTopics([mqttDeviceId]);
      const responsePromise = _waitForConfigResponse(mqttDeviceId, sensorId, 'set', 'sensor');

      await mqttService.publishSensorConfigAction({
        deviceId: mqttDeviceId,
        sensorId,
        action: 'set',
        offset: nextOffset,
        minAlarm: nextMin,
        maxAlarm: nextMax,
        alarmEnabled: modalIsCanhBao,
      });

      const response = await responsePromise;
      if (response?.isSuccess === false) {
        throw new Error('Thiết bị từ chối cập nhật cấu hình cảm biến');
      }

      const appliedMin = response.minAlarm ?? nextMin;
      const appliedMax = response.maxAlarm ?? nextMax;
      const appliedOffset = response.offset ?? nextOffset;
      const appliedIsCanhBao = response.alarmEnabled ?? modalIsCanhBao;

      await _createSensorHistory(selectedDevice, 'set', appliedMin, appliedMax, appliedOffset);
      await Api.UpdateNmThietBi({
        id: selectedDevice.id,
        maTB: sensorId,
        tenTB: selectedDevice.name,
        moTa: selectedDevice.moTa,
        donVi: selectedDevice.unit,
        giaTri: toSafeNumber(appliedOffset),
        mmin: toSafeNumber(appliedMin),
        mmax: toSafeNumber(appliedMax),
        ofset: toSafeNumber(appliedOffset),
        isCanhBao: appliedIsCanhBao,
        tnKhoiNhaId: selectedDevice.tnKhoiNhaId,
        idKhoiNha: selectedDevice.tnKhoiNhaId,
        nM_PhanLoaiTBId: selectedDevice.nM_PhanLoaiTBId,
      });

      _updateDeviceInState(selectedDevice.id, {
        min: appliedMin,
        max: appliedMax,
        offset: appliedOffset,
        isCanhBao: appliedIsCanhBao,
      });

      Alert.alert('Thông báo', 'Thiết lập thành công.');
      _closeDeviceModal(true);
    } catch (error: any) {
      Alert.alert('Đã có lỗi xảy ra', error?.message || 'Không cập nhật được thiết bị');
    } finally {
      setSubmittingDeviceAction(false);
    }
  };

  const _onGetHvacDevice = async () => {
    if (!selectedDevice) {
      return;
    }

    const mqttDeviceId = selectedDevice.mqttId;

    setSubmittingDeviceAction(true);
    try {
      mqttService.ensureDeviceTopics([mqttDeviceId]);
      const responsePromise = _waitForConfigResponse(mqttDeviceId, '', 'get', 'hvac');

      await mqttService.publishHvacConfigAction({
        deviceId: mqttDeviceId,
        action: 'get',
      });

      const response = await responsePromise;
      if (response?.isSuccess === false) {
        throw new Error('Thiết bị từ chối trả cấu hình điều hòa');
      }

      const nextMode = normalizeHvacMode(response.mode, hvacMode);
      const nextCyclicalTime = String(response.cyclicalTime ?? hvacCyclicalTime ?? '0');
      const nextUpperThreshold = response.upperThreshold ?? selectedDevice.max;
      const nextLowerThreshold = response.lowerThreshold ?? selectedDevice.min;
      const nextQuantity = response.quantity ?? hvacQuantity ?? '';

      setHvacMode(nextMode);
      setHvacCyclicalTime(nextCyclicalTime);
      setHvacUpperThreshold(toStringNumber(nextUpperThreshold));
      setHvacLowerThreshold(toStringNumber(nextLowerThreshold));
      setHvacQuantity(nextQuantity);
      _cacheHvacConfig(selectedDevice.id, {
        mode: nextMode,
        cyclicalTime: nextCyclicalTime,
        upperThreshold: toStringNumber(nextUpperThreshold),
        lowerThreshold: toStringNumber(nextLowerThreshold),
        quantity: nextQuantity,
      });

      _updateDeviceInState(selectedDevice.id, {
        min: nextLowerThreshold,
        max: nextUpperThreshold,
        offset: selectedDevice.offset,
        isCanhBao: selectedDevice.isCanhBao,
      });
    } catch (error: any) {
      Alert.alert('Đã có lỗi xảy ra', error?.message || 'Không lấy được cấu hình điều hòa');
    } finally {
      setSubmittingDeviceAction(false);
    }
  };

  const _onSetHvacDevice = async () => {
    if (!selectedDevice) {
      return;
    }

    const mqttDeviceId = selectedDevice.mqttId;
    const persistedDeviceValue = selectedDevice.value;
    const nextMode = normalizeHvacMode(hvacMode, 'auto');
    const nextCyclicalTime = String(hvacCyclicalTime ?? '').trim() || '0';
    const nextUpperThreshold = _parseModalNumber(hvacUpperThreshold, selectedDevice.max);
    const nextLowerThreshold = _parseModalNumber(hvacLowerThreshold, selectedDevice.min);

    if (
      nextLowerThreshold != null
      && nextUpperThreshold != null
      && nextLowerThreshold > nextUpperThreshold
    ) {
      Alert.alert('Thông báo', 'Ngưỡng dưới không được lớn hơn ngưỡng trên');
      return;
    }

    setSubmittingDeviceAction(true);
    try {
      mqttService.ensureDeviceTopics([mqttDeviceId]);
      const responsePromise = _waitForConfigResponse(mqttDeviceId, '', 'set', 'hvac');

      await mqttService.publishHvacConfigAction({
        deviceId: mqttDeviceId,
        action: 'set',
        mode: nextMode,
        cyclicalTime: nextCyclicalTime,
        upperThreshold: nextUpperThreshold,
        lowerThreshold: nextLowerThreshold,
      });

      const response = await responsePromise;
      if (response?.isSuccess === false) {
        throw new Error('Thiết bị từ chối cập nhật cấu hình điều hòa');
      }

      setHvacMode(nextMode);
      setHvacCyclicalTime(nextCyclicalTime);
      setHvacUpperThreshold(toStringNumber(nextUpperThreshold));
      setHvacLowerThreshold(toStringNumber(nextLowerThreshold));
      _cacheHvacConfig(selectedDevice.id, {
        mode: nextMode,
        cyclicalTime: nextCyclicalTime,
        upperThreshold: toStringNumber(nextUpperThreshold),
        lowerThreshold: toStringNumber(nextLowerThreshold),
        quantity: hvacConfigCacheRef.current[selectedDevice.id]?.quantity ?? hvacQuantity ?? '',
      });

      await Api.UpdateNmThietBi({
        id: selectedDevice.id,
        maTB: selectedDevice.maTB || selectedDevice.sensorId,
        tenTB: selectedDevice.name,
        moTa: selectedDevice.moTa,
        donVi: selectedDevice.unit,
        giaTri: toSafeNumber(persistedDeviceValue),
        mmin: toSafeNumber(nextLowerThreshold),
        mmax: toSafeNumber(nextUpperThreshold),
        ofset: toSafeNumber(selectedDevice.offset),
        isCanhBao: selectedDevice.isCanhBao,
        tnKhoiNhaId: selectedDevice.tnKhoiNhaId,
        idKhoiNha: selectedDevice.tnKhoiNhaId,
        nM_PhanLoaiTBId: selectedDevice.nM_PhanLoaiTBId,
      });

      _updateDeviceInState(selectedDevice.id, {
        min: nextLowerThreshold,
        max: nextUpperThreshold,
        offset: selectedDevice.offset,
        isCanhBao: selectedDevice.isCanhBao,
      });

      Alert.alert('Thông báo', 'Thiết lập điều hòa thành công.');
      _closeHvacModal(true);
    } catch (error: any) {
      Alert.alert('Đã có lỗi xảy ra', error?.message || 'Không cập nhật được điều hòa');
    } finally {
      setSubmittingDeviceAction(false);
    }
  };

  const _initData = async () => {
    setLoading(true);
    try {
      await Promise.all([GetuserEdit(), _fetchBuildings()]);
    } catch {
      Alert.alert('Đã có lỗi xảy ra', 'Vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  const _setBuildingStorage = async (buildingId: string, nextBuildings = buildingList) => {
    const selectedBuildingData = nextBuildings.find(
      (building) => String(building.id) === buildingId,
    );

    await AsyncStorage.setItem('idTN', buildingId);

    if (selectedBuildingData?.tenTn) {
      await AsyncStorage.setItem('tenToaNha', selectedBuildingData.tenTn);
    }
  };

  const GetuserEdit = async () => {
    const res = await Api.GetUser(userId);
    if (res?.data?.result) {
      setApartment(res.data.result);
      return;
    }

    setApartment(null);
  };

  const _fetchBlockSections = async (buildingId: string) => {
    if (!buildingId) {
      setBlockSections([]);
      mqttService.syncDeviceTopics([]);
      return;
    }

    setSectionLoading(true);
    try {
      const blockRes = await Api.GetKhoiNha(buildingId);
      const rawBlocks = normalizeListResult(blockRes);
      const blocks = rawBlocks
        .map((item: any, index: number) => normalizeBuildingBlock(item, index))
        .filter(Boolean) as BuildingBlock[];

      if (!blocks.length) {
        setBlockSections([]);
        mqttService.syncDeviceTopics([]);
        return;
      }

      const deviceResponses = await Promise.all(
        blocks.map(async (block) => {
          try {
            const response = await Api.GetThietBiTheoKhoiNha(block.name);
            return { block, response };
          } catch {
            return null;
          }
        }),
      );

      const nextSections = deviceResponses
        .map((entry) => {
          if (!entry) {
            return null;
          }

          const devices = normalizeListResult(entry.response)
            .map((item: any, index: number) => (
              normalizeDevice(item, index, entry.block.name, entry.block.id)
            ))
            .filter(Boolean) as DeviceCard[];

          if (!devices.length) {
            return null;
          }

          const alertCount = devices.filter((device) => device.isAlert).length;

          return {
            id: entry.block.id,
            name: entry.block.name,
            totalDevices: devices.length,
            alertCount,
            normalCount: devices.length - alertCount,
            devices,
          };
        })
        .filter(Boolean)
        .sort((first: any, second: any) => String(first.name).localeCompare(String(second.name))) as BlockSection[];

      setBlockSections(nextSections);
      _syncMqttSubscriptions(nextSections);
    } catch {
      setBlockSections([]);
      mqttService.syncDeviceTopics([]);
      Alert.alert('Đã có lỗi xảy ra', 'Không tải được dữ liệu khối nhà');
    } finally {
      setSectionLoading(false);
    }
  };

  const _loadBuildingDashboard = async (buildingId: string, nextBuildings = buildingList) => {
    const normalizedBuildingId = String(buildingId ?? '');
    setSelectedBuilding(normalizedBuildingId);
    await _setBuildingStorage(normalizedBuildingId, nextBuildings);
    await _fetchBlockSections(normalizedBuildingId);
  };

  const _fetchBuildings = async () => {
    try {
      const res = await Api.getTN(userId, tenantId);
      if (!res?.data?.result?.length) {
        setBuildingList([]);
        setSelectedBuilding('');
        setBlockSections([]);
        mqttService.syncDeviceTopics([]);
        return;
      }

      const nextBuildings: BuildingItem[] = res.data.result;
      setBuildingList(nextBuildings);

      const savedBuildingId = await AsyncStorage.getItem('idTN');
      const hasSavedBuilding = nextBuildings.some(
        (building) => String(building.id) === String(savedBuildingId),
      );
      const defaultBuilding = hasSavedBuilding
        ? nextBuildings.find((building) => String(building.id) === String(savedBuildingId))
        : nextBuildings[0];
      const defaultBuildingId = defaultBuilding?.id != null ? String(defaultBuilding.id) : '';

      if (!defaultBuildingId) {
        setSelectedBuilding('');
        setBlockSections([]);
        mqttService.syncDeviceTopics([]);
        return;
      }

      await _loadBuildingDashboard(defaultBuildingId, nextBuildings);
    } catch {
      setBuildingList([]);
      setSelectedBuilding('');
      setBlockSections([]);
      mqttService.syncDeviceTopics([]);
    }
  };

  const _onSelectBuilding = async (buildingId: string | number) => {
    const normalizedBuildingId = String(buildingId ?? '');

    if (!normalizedBuildingId) {
      return;
    }

    await _loadBuildingDashboard(normalizedBuildingId);
  };

  const _onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([GetuserEdit(), _fetchBuildings()]);
    } finally {
      setRefreshing(false);
    }
  };

  const _onLogout = async () => {
    await AsyncStorage.multiRemove([
      'accessToken',
      'refreshToken',
      'tenantName',
      'idTN',
      'tenToaNha',
    ]);
    dispatch(clearUser());
    navigation.navigate('AuthStack');
  };

  const _showPopUpInformation = () => {
    EventBus.fireEvent(SHOW_POPUP_INFORMATION, {
      visible: true,
      title: apartment?.user?.name || nickName || 'Người dùng',
      subTitle: apartment?.user?.userName || '',
      FcmToken: '',
      NickName: '',
      showNickName: false,
      onPress: _onLogout,
      onNewPass: () => navigation.navigate('ForgotScreen'),
    });
  };

  const totalRooms = blockSections.length;
  const totalNormalRooms = blockSections.filter((section) => section.alertCount === 0).length;
  const totalAlertRooms = blockSections.filter((section) => section.alertCount > 0).length;
  const pickerValue = selectedBuilding || (buildingList[0]?.id != null ? String(buildingList[0].id) : 'placeholder');
  const alertPulseStyle = {
    transform: [{
      scale: alertPulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.08],
      }),
    }],
    opacity: alertPulseAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0.65],
    }),
  };

  return (
    <View style={styles.container}>
      <MyStatusBar backgroundColor={Colors.transparent} />

      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={_onRefresh}
            tintColor={Colors.mainColor}
          />
        }
      >
        <View style={styles.header}>
          <Image source={Logo} style={styles.headerLeft} resizeMode="contain" />
        </View>

        <View style={styles.greetingWrapper}>
          <TouchableOpacity onPress={_showPopUpInformation} activeOpacity={0.7}>
            <Text style={styles.greetingText}>Xin chào {apartment?.user?.name || nickName || ''}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionShell}>
          <View style={styles.pickerShell}>
            <Icon5 name="building" size={20} color={Colors.mainColor} style={styles.pickerIcon} />
            <Picker
              style={styles.picker}
              mode="dropdown"
              selectedValue={pickerValue}
              onValueChange={(itemValue) => {
                if (itemValue !== 'placeholder') {
                  _onSelectBuilding(itemValue);
                }
              }}
              dropdownIconColor={Colors.mainColor}
            >
              {buildingList.length ? (
                buildingList.map((building) => (
                  <Picker.Item
                    key={String(building.id)}
                    label={building.tenTn}
                    value={String(building.id)}
                  />
                ))
              ) : (
                <Picker.Item label="Không có tòa nhà" value="placeholder" />
              )}
            </Picker>
          </View>
        </View>

        {!!blockSections.length && (
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, styles.summaryBlue]}>
              <Text style={styles.summaryTitle}>Tổng phòng</Text>
              <Text style={[styles.summaryValue, styles.summaryValueBlue]}>{totalRooms}</Text>
            </View>

            <View style={[styles.summaryCard, styles.summaryGreen]}>
              <Text style={styles.summaryTitle}>Bình thường</Text>
              <Text style={[styles.summaryValue, styles.summaryValueGreen]}>{totalNormalRooms}</Text>
            </View>

            <View style={[styles.summaryCard, styles.summaryOrange, styles.summaryCardLast]}>
              <Text style={styles.summaryTitle}>Cảnh báo</Text>
              <Text style={[styles.summaryValue, styles.summaryValueOrange]}>{totalAlertRooms}</Text>
            </View>
          </View>
        )}

        {blockSections.length ? (
          blockSections.map((section) => (
            <View
              key={section.id}
              style={[
                styles.roomCard,
                section.alertCount > 0 ? styles.roomCardAlert : styles.roomCardNormal,
              ]}
            >
              <View style={styles.roomHeader}>
                <View style={styles.roomTitleWrap}>
                  <Text style={styles.roomTitle}>Phòng {section.name}</Text>
                  <Text style={styles.roomSubtitle}>
                    {section.totalDevices} Thiết bị | {section.alertCount} Cảnh báo
                  </Text>
                </View>

                <Animated.View style={section.alertCount > 0 ? alertPulseStyle : undefined}>
                  <View
                    style={[
                      styles.roomStatusPill,
                    section.alertCount > 0 ? styles.alertPill : styles.normalPill,
                  ]}
                >
                  <View
                    style={[
                      styles.roomStatusDot,
                      section.alertCount > 0 ? styles.alertDot : styles.normalDot,
                    ]}
                  />
                  <Text
                    style={[
                      styles.roomStatusText,
                      section.alertCount > 0 ? styles.alertText : styles.normalText,
                    ]}
                  >
                    {section.alertCount > 0 ? 'Cảnh báo' : 'Bình thường'}
                  </Text>
                </View>
                </Animated.View>
              </View>

              <View style={styles.deviceGrid}>
                {section.devices.map((device) => (
                  <Pressable
                    key={device.id}
                    onPressIn={() => _openDeviceModal(device)}
                    style={[
                      styles.deviceCard,
                      {
                        borderTopColor: device.isAlert ? '#f97316' : NORMAL_DEVICE_ACCENT_COLOR,
                        shadowColor: device.isAlert ? '#f97316' : NORMAL_DEVICE_ACCENT_COLOR,
                      },
                    ]}
                  >
                    <View style={styles.deviceTopRow}>
                      <View style={styles.deviceHeading}>
                        <Text style={styles.deviceType}>{device.name}</Text>
                      </View>

                      <Animated.View style={device.isAlert ? alertPulseStyle : undefined}>
                        <View
                          style={[
                            styles.statusPill,
                          {
                            backgroundColor: device.isAlert ? '#fff7ed' : NORMAL_DEVICE_SOFT_COLOR,
                            borderColor: device.isAlert ? '#fdba74' : NORMAL_DEVICE_ACCENT_COLOR,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            { backgroundColor: device.isAlert ? '#f97316' : NORMAL_DEVICE_ACCENT_COLOR },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            { color: device.isAlert ? '#ea580c' : NORMAL_DEVICE_ACCENT_COLOR },
                          ]}
                        >
                          {device.isAlert ? 'Cảnh báo' : 'Bình thường'}
                        </Text>
                      </View>
                      </Animated.View>
                    </View>

                    <Text
                      style={[
                        styles.deviceValue,
                        { color: device.isAlert ? '#f97316' : NORMAL_DEVICE_ACCENT_COLOR },
                      ]}
                    >
                      {formatValue(device.value)}
                      <Text style={styles.deviceUnit}>{device.unit ? ` ${device.unit}` : ''}</Text>
                    </Text>

                    <Text style={styles.deviceRange}>{formatRange(device.min, device.max, device.unit)}</Text>
                    <Text style={styles.deviceFootnote}>{device.typeName}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Icon5 name="inbox" size={28} color="#94a3b8" />
            <Text style={styles.emptyTitle}>Chưa có dữ liệu hiển thị</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={isDeviceModalVisible}
        onRequestClose={() => _closeDeviceModal()}
      >
        <Pressable style={styles.deviceModalBackdrop} onPress={() => _closeDeviceModal()}>
          <Pressable
            style={styles.deviceModalCard}
            onPress={(event: any) => event?.stopPropagation?.()}
          >
            <View style={styles.deviceModalHeader}>
              <Text style={styles.deviceModalTitle}>
                {selectedDevice?.name || 'Thiết bị'}
              </Text>

              <TouchableOpacity
                style={[
                  styles.deviceModalCloseIcon,
                  isSubmittingDeviceAction ? styles.deviceModalCloseIconDisabled : null,
                ]}
                onPress={() => _closeDeviceModal()}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Icon5 name="times" size={14} color="#475569" />
              </TouchableOpacity>
            </View>

            <View style={styles.deviceModalValueWrap}>
              <Text style={styles.deviceModalValueLabel}>Giá trị hiện tại</Text>
              <Text style={styles.deviceModalValueText}>
                {formatValue(selectedDevice?.value ?? null)}
                {selectedDevice?.unit ? ` ${selectedDevice.unit}` : ''}
              </Text>
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Offset</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={modalOffset}
                onChangeText={setModalOffset}
                onBlur={() => {
                  if (String(modalOffset).trim() === '') {
                    setModalOffset('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="decimal-pad"
                placeholder="Nhập Offset"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Min</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={modalMin}
                onChangeText={setModalMin}
                onBlur={() => {
                  if (String(modalMin).trim() === '') {
                    setModalMin('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="decimal-pad"
                placeholder="Nhập min"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Max</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={modalMax}
                onChangeText={setModalMax}
                onBlur={() => {
                  if (String(modalMax).trim() === '') {
                    setModalMax('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="decimal-pad"
                placeholder="Nhập max"
                placeholderTextColor="#94a3b8"
              />
            </View>

            

            <View style={styles.deviceModalSwitchRow}>
              <Text style={styles.deviceModalLabel}>Cảnh báo</Text>
              <Switch
                value={modalIsCanhBao}
                onValueChange={setModalIsCanhBao}
                disabled={isSubmittingDeviceAction}
                trackColor={{ false: '#cbd5e1', true: '#fdba74' }}
                thumbColor={modalIsCanhBao ? '#f97316' : '#f8fafc'}
              />
            </View>

            <View style={styles.deviceModalActions}>
              <TouchableOpacity
                style={[styles.deviceModalButton, styles.deviceModalGetButton]}
                onPress={_onGetDevice}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Text style={styles.deviceModalButtonText}>GET</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.deviceModalButton, styles.deviceModalSetButton]}
                onPress={_onSetDevice}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Text style={styles.deviceModalButtonText}>SET</Text>
              </TouchableOpacity>
            </View>

            {isSubmittingDeviceAction ? (
              <Text style={styles.deviceModalStatusText}>Đang xử lý...</Text>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        transparent
        animationType="fade"
        visible={isHvacModalVisible}
        onRequestClose={() => _closeHvacModal()}
      >
        <Pressable style={styles.deviceModalBackdrop} onPress={() => _closeHvacModal()}>
          <Pressable
            style={styles.deviceModalCard}
            onPress={(event: any) => event?.stopPropagation?.()}
          >
            <View style={styles.deviceModalHeader}>
              <Text style={styles.deviceModalTitle}>
                {selectedDevice?.name || 'Điều hòa'}
              </Text>

              <TouchableOpacity
                style={[
                  styles.deviceModalCloseIcon,
                  isSubmittingDeviceAction ? styles.deviceModalCloseIconDisabled : null,
                ]}
                onPress={() => _closeHvacModal()}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Icon5 name="times" size={14} color="#475569" />
              </TouchableOpacity>
            </View>

            <View style={styles.deviceModalValueWrap}>
              <Text style={styles.deviceModalValueLabel}>Giá trị hiện tại</Text>
              <Text style={styles.deviceModalValueText}>
                {formatValue(selectedDevice?.value ?? null)}
                {selectedDevice?.unit ? ` ${selectedDevice.unit}` : ''}
              </Text>
            </View>

            {/* <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Số lượng</Text>
              <View style={styles.deviceModalReadonlyBox}>
                <Text style={styles.deviceModalReadonlyText}>{hvacQuantity || '--'}</Text>
              </View>
            </View> */}

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Mode</Text>
              <View style={styles.deviceModalPickerShell}>
                <Picker
                  style={styles.deviceModalPicker}
                  selectedValue={hvacMode}
                  onValueChange={(value) => setHvacMode(normalizeHvacMode(value, hvacMode))}
                  enabled={!isSubmittingDeviceAction}
                  dropdownIconColor={Colors.mainColor}
                >
                  <Picker.Item label="Auto" value="auto" />
                  <Picker.Item label="Manual" value="manual" />
                  <Picker.Item label="Auto/Manual" value="auto/manual" />
                </Picker>
              </View>
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Chu kỳ</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={hvacCyclicalTime}
                onChangeText={setHvacCyclicalTime}
                onBlur={() => {
                  if (String(hvacCyclicalTime).trim() === '') {
                    setHvacCyclicalTime('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="number-pad"
                placeholder="Nhập cyclical_time"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Ngưỡng trên</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={hvacUpperThreshold}
                onChangeText={setHvacUpperThreshold}
                onBlur={() => {
                  if (String(hvacUpperThreshold).trim() === '') {
                    setHvacUpperThreshold('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="decimal-pad"
                placeholder="Nhập upper_threshold"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.deviceModalRow}>
              <Text style={styles.deviceModalLabel}>Ngưỡng dưới</Text>
              <TextInput
                style={styles.deviceModalInput}
                value={hvacLowerThreshold}
                onChangeText={setHvacLowerThreshold}
                onBlur={() => {
                  if (String(hvacLowerThreshold).trim() === '') {
                    setHvacLowerThreshold('0');
                  }
                }}
                editable={!isSubmittingDeviceAction}
                keyboardType="decimal-pad"
                placeholder="Nhập lower_threshold"
                placeholderTextColor="#94a3b8"
              />
            </View>

            <View style={styles.deviceModalActions}>
              <TouchableOpacity
                style={[styles.deviceModalButton, styles.deviceModalGetButton]}
                onPress={_onGetHvacDevice}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Text style={styles.deviceModalButtonText}>GET</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.deviceModalButton, styles.deviceModalSetButton]}
                onPress={_onSetHvacDevice}
                disabled={isSubmittingDeviceAction}
                activeOpacity={0.8}
              >
                <Text style={styles.deviceModalButtonText}>SET</Text>
              </TouchableOpacity>
            </View>

            {isSubmittingDeviceAction ? (
              <Text style={styles.deviceModalStatusText}>Đang xử lý...</Text>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>

      <PopupInformation />
      <Loading fetching={isLoading || isSectionLoading} />
    </View>
  );
};

export default HomeScreen;
