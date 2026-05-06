import {
  MqttClient,
  MqttEvent,
  MqttOptionsBuilder,
} from 'react-native-mqtt-clients';
import type { MqttOptions } from 'react-native-mqtt-clients';
import EventBus from './EventBus';
import { MQTT_CONFIG_RESPONSE, MQTT_DEVICE_UPDATE } from '../constants';

const BROKER_URI = 'tcp://vparking.click:1883';
const USERNAME = 'admin';
const PASSWORD = 'Mqtt@2026';
const SENSOR_SUFFIX = 'Sensor';
const CONFIG_SUFFIX = 'Config/Response';
const CONFIG_ACTION_SUFFIX = 'Config/Action';

type MqttUpdatePayload = {
  id: string;
  topic: string;
  value: number | null;
  min: number | null;
  max: number | null;
  sensorValues: Record<string, number>;
  raw: any;
};

type MqttConfigResponsePayload = {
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

const decodePayload = (payload: Uint8Array) => {
  const GlobalTextDecoder = (global as any).TextDecoder;

  if (typeof GlobalTextDecoder === 'function') {
    try {
      return new GlobalTextDecoder().decode(payload);
    } catch {
      // Fall through to ASCII decoding.
    }
  }

  return String.fromCharCode(...Array.from(payload));
};

const encodePayload = (text: string) => {
  const GlobalTextEncoder = (global as any).TextEncoder;

  if (typeof GlobalTextEncoder === 'function') {
    try {
      return new GlobalTextEncoder().encode(text);
    } catch {
      // Fall through to ASCII encoding.
    }
  }

  return Uint8Array.from(Array.from(text).map((char) => char.charCodeAt(0)));
};

const normalizeDeviceId = (id: string) => id.trim();

const buildDeviceTopics = (id: string) => [
  `SRMS/${id}/${SENSOR_SUFFIX}`,
  `SRMS/${id}/${CONFIG_SUFFIX}`,
];

const parseMqttTopicId = (topic: string) => {
  const parts = topic.split('/');
  if (parts.length < 3 || parts[0] !== 'SRMS') {
    return null;
  }

  const id = normalizeDeviceId(parts[1] || '');
  const suffix = parts.slice(2).join('/');

  if (!id || (suffix !== SENSOR_SUFFIX && suffix !== CONFIG_SUFFIX)) {
    return null;
  }

  return id;
};

const normalizeSensorId = (value: any) => String(value ?? '').trim();
const formatConfigNumber = (value: number) => Number.isFinite(value) ? value.toString() : '0.0';
const normalizeMode = (value: any): 'auto' | 'manual' | '' => {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'auto' || normalized === 'manual') {
    return normalized;
  }

  return '';
};
const toConfigString = (value: any): string | null => {
  const normalized = String(value ?? '').trim();
  return normalized ? normalized : null;
};

const toFiniteNumber = (value: any): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    const normalized = trimmed.replace(',', '.');
    const nextValue = Number(normalized);
    return Number.isFinite(nextValue) ? nextValue : null;
  }

  return null;
};

const tryParseJson = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) {
    return value;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
};

const pickNumberByKeys = (sources: any[], keys: string[]): number | null => {
  for (const source of sources) {
    if (!source || typeof source !== 'object') {
      continue;
    }

    for (const key of keys) {
      if (!Object.prototype.hasOwnProperty.call(source, key)) {
        continue;
      }

      const nextValue = toFiniteNumber(source[key]);
      if (nextValue != null) {
        return nextValue;
      }
    }
  }

  return null;
};

const parseUpdatePayload = (id: string, topic: string, payloadText: string): MqttUpdatePayload => {
  const parsed = tryParseJson(payloadText);
  const sources = [
    parsed,
    parsed?.data,
    parsed?.result,
    parsed?.payload,
  ];

  let value = pickNumberByKeys(sources, ['giaTri', 'value', 'Value', 'sensorValue', 'val']);
  const min = pickNumberByKeys(sources, ['mmin', 'min', 'Min', 'minimum']);
  const max = pickNumberByKeys(sources, ['mmax', 'max', 'Max', 'maximum']);
  const sensorValues: Record<string, number> = {};
  const sensorLists = [
    parsed?.sensor,
    parsed?.sensors,
    parsed?.data?.sensor,
    parsed?.data?.sensors,
    parsed?.result?.sensor,
    parsed?.result?.sensors,
  ];

  sensorLists.forEach((sensorList) => {
    if (!Array.isArray(sensorList)) {
      return;
    }

    sensorList.forEach((sensorItem) => {
      const sensorId = normalizeSensorId(sensorItem?.id);
      const sensorValue = toFiniteNumber(sensorItem?.value);

      if (!sensorId || sensorValue == null) {
        return;
      }

      sensorValues[sensorId] = sensorValue;
    });
  });

  if (value == null && !Object.keys(sensorValues).length) {
    value = toFiniteNumber(payloadText);
  }

  return {
    id,
    topic,
    value,
    min,
    max,
    sensorValues,
    raw: parsed,
  };
};

const parseAction = (value: any): 'get' | 'set' | '' => {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'get' || normalized === 'set') {
    return normalized;
  }

  return '';
};

const parseAlarmEnabled = (value: any): boolean | null => {
  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = String(value ?? '').trim().toLowerCase();
  if (normalized === 'enable' || normalized === 'true' || normalized === '1') {
    return true;
  }
  if (normalized === 'disable' || normalized === 'false' || normalized === '0') {
    return false;
  }

  return null;
};

const parseSuccessValue = (value: any): boolean | null => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value === 1) {
      return true;
    }
    if (value === 0) {
      return false;
    }
    return null;
  }

  const normalized = String(value ?? '').trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  if (['success', 'ok', 'done', 'true', '1', 'passed'].includes(normalized)) {
    return true;
  }

  if (['fail', 'failed', 'error', 'false', '0', 'timeout'].includes(normalized)) {
    return false;
  }

  return null;
};

const parseConfigType = (parsed: any): 'sensor' | 'hvac' | '' => {
  if (!parsed || typeof parsed !== 'object') {
    return '';
  }

  if ((parsed as any).hvac_cfg || (parsed as any).hvacCfg || (parsed as any).hvac) {
    return 'hvac';
  }

  if ((parsed as any).sensor_cfg || (parsed as any).sensorCfg || (parsed as any).sensor) {
    return 'sensor';
  }

  return '';
};

const parseConfigResponsePayload = (
  deviceId: string,
  topic: string,
  payloadText: string,
): MqttConfigResponsePayload => {
  const parsed = tryParseJson(payloadText);
  const configType = parseConfigType(parsed);
  const source = (typeof parsed === 'object' && parsed
    ? (
      configType === 'hvac'
        ? (parsed as any).hvac_cfg ?? (parsed as any).hvacCfg ?? (parsed as any).hvac ?? parsed
        : (parsed as any).sensor_cfg ?? (parsed as any).sensorCfg ?? (parsed as any).sensor ?? parsed
    )
    : null) as any;

  const sensorId = normalizeSensorId(source?.id ?? (parsed as any)?.id);
  const action = parseAction(source?.action ?? (parsed as any)?.action);
  const minAlarm = toFiniteNumber(source?.min_alarm ?? source?.minAlarm ?? (parsed as any)?.min_alarm);
  const maxAlarm = toFiniteNumber(source?.max_alarm ?? source?.maxAlarm ?? (parsed as any)?.max_alarm);
  const offset = toFiniteNumber(source?.offset ?? source?.ofset ?? (parsed as any)?.offset);
  const alarmEnabled = parseAlarmEnabled(source?.alarm ?? (parsed as any)?.alarm);
  const mode = normalizeMode(source?.mode ?? (parsed as any)?.mode);
  const cyclicalTime = toConfigString(
    source?.cyclical_time ?? source?.cyclicalTime ?? (parsed as any)?.cyclical_time,
  );
  const upperThreshold = toFiniteNumber(
    source?.upper_threshold ?? source?.upperThreshold ?? (parsed as any)?.upper_threshold,
  );
  const lowerThreshold = toFiniteNumber(
    source?.lower_threshold ?? source?.lowerThreshold ?? (parsed as any)?.lower_threshold,
  );
  const quantity = toConfigString(source?.quantity ?? (parsed as any)?.quantity);

  const successCandidates = [
    (parsed as any)?.success,
    source?.success,
    (parsed as any)?.isSuccess,
    source?.isSuccess,
    (parsed as any)?.ok,
    source?.ok,
  ];
  let successByField: boolean | null = null;

  successCandidates.forEach((candidate) => {
    const parsedSuccess = parseSuccessValue(candidate);
    if (parsedSuccess === true) {
      successByField = true;
      return;
    }

    if (parsedSuccess === false && successByField == null) {
      successByField = false;
    }
  });

  const statusValue = (parsed as any)?.status ?? source?.status ?? (parsed as any)?.result ?? source?.result;
  const successByStatus = parseSuccessValue(statusValue);
  const successByText = /"?success"?\s*:\s*true|\bsuccess\b|thanh\s*cong|\bok\b/i.test(payloadText);
  const hasConfigSnapshot = (
    minAlarm != null
    || maxAlarm != null
    || offset != null
    || alarmEnabled != null
    || upperThreshold != null
    || lowerThreshold != null
    || Boolean(mode)
    || cyclicalTime != null
    || quantity != null
  );

  return {
    deviceId,
    topic,
    configType,
    sensorId,
    action,
    minAlarm,
    maxAlarm,
    offset,
    alarmEnabled,
    mode,
    cyclicalTime,
    upperThreshold,
    lowerThreshold,
    quantity,
    isSuccess: successByField ?? successByStatus ?? (hasConfigSnapshot ? true : null) ?? successByText,
    raw: parsed,
    rawText: payloadText,
  };
};

class MqttService {
  private client: MqttClient | null = null;
  private initialized = false;
  private connectingPromise: Promise<void> | null = null;
  private activeSession = 0;
  private isConnected = false;
  private desiredTopics = new Set<string>();
  private subscribedTopics = new Set<string>();

  private buildOptions = (): MqttOptions => {
    const options = new MqttOptionsBuilder()
      .uri(BROKER_URI)
      .clientId(`giamsat_${Date.now()}`)
      .username(USERNAME)
      .password(PASSWORD)
      .keepalive(60)
      .cleanSession(true)
      .protocolVersion(4)
      .autoReconnect(true)
      .build() as MqttOptions & { clean?: boolean };

    // Native layer currently reads "clean" instead of "cleanSession".
    options.clean = true;

    return options;
  };

  private syncSubscriptions = () => {
    if (!this.client || !this.isConnected) {
      return;
    }

    const topicsToUnsubscribe = Array.from(this.subscribedTopics)
      .filter((topic) => !this.desiredTopics.has(topic));

    if (topicsToUnsubscribe.length) {
      this.client.unsubscribe(topicsToUnsubscribe);
      topicsToUnsubscribe.forEach((topic) => this.subscribedTopics.delete(topic));
      console.log('[MQTT] unsubscribed topics', topicsToUnsubscribe.length);
    }

    const topicsToSubscribe = Array.from(this.desiredTopics)
      .filter((topic) => !this.subscribedTopics.has(topic));

    topicsToSubscribe.forEach((topic) => {
      this.client?.subscribe({ topic, qos: 0 });
      this.subscribedTopics.add(topic);
    });

    if (topicsToSubscribe.length) {
      console.log('[MQTT] subscribed topics', topicsToSubscribe.length);
    }
  };

  syncDeviceTopics = (deviceIds: string[]) => {
    const nextTopics = new Set<string>();

    deviceIds
      .map((id) => normalizeDeviceId(String(id || '')))
      .filter(Boolean)
      .forEach((id) => {
        buildDeviceTopics(id).forEach((topic) => nextTopics.add(topic));
      });

    this.desiredTopics = nextTopics;
    this.syncSubscriptions();
  };

  ensureDeviceTopics = (deviceIds: string[]) => {
    const nextTopics = new Set(this.desiredTopics);

    deviceIds
      .map((id) => normalizeDeviceId(String(id || '')))
      .filter(Boolean)
      .forEach((id) => {
        buildDeviceTopics(id).forEach((topic) => nextTopics.add(topic));
      });

    this.desiredTopics = nextTopics;
    this.syncSubscriptions();
  };

  publishSensorConfigAction = async (params: {
    deviceId: string;
    sensorId: string;
    action: 'get' | 'set';
    offset?: number;
    minAlarm?: number;
    maxAlarm?: number;
    alarmEnabled?: boolean;
  }) => {
    if (!this.client || !this.isConnected) {
      throw new Error('MQTT ch\u01b0a k\u1ebft n\u1ed1i');
    }

    const normalizedDeviceId = normalizeDeviceId(params.deviceId);
    const normalizedSensorId = normalizeSensorId(params.sensorId);

    if (!normalizedDeviceId || !normalizedSensorId) {
      throw new Error('Thi\u1ebfu deviceId ho\u1eb7c sensorId \u0111\u1ec3 g\u1eedi c\u1ea5u h\u00ecnh MQTT');
    }

    const topic = `SRMS/${normalizedDeviceId}/${CONFIG_ACTION_SUFFIX}`;

    const sensorPayload: Record<string, string> = {
      action: params.action,
      id: normalizedSensorId,
    };

    if (params.action === 'set') {
      sensorPayload.offset = formatConfigNumber(params.offset ?? 0);
      sensorPayload.min_alarm = formatConfigNumber(params.minAlarm ?? 0);
      sensorPayload.max_alarm = formatConfigNumber(params.maxAlarm ?? 0);
      sensorPayload.alarm = params.alarmEnabled ? 'enable' : 'disable';
    }

    const payloadText = JSON.stringify({ sensor: sensorPayload });
    this.client.publish(topic, encodePayload(payloadText), { qos: 0, retain: false });
  };

  publishHvacConfigAction = async (params: {
    deviceId: string;
    action: 'get' | 'set';
    mode?: 'auto' | 'manual' | string;
    cyclicalTime?: string;
    upperThreshold?: number;
    lowerThreshold?: number;
  }) => {
    if (!this.client || !this.isConnected) {
      throw new Error('MQTT chưa kết nối');
    }

    const normalizedDeviceId = normalizeDeviceId(params.deviceId);
    if (!normalizedDeviceId) {
      throw new Error('Thiếu deviceId để gửi cấu hình MQTT');
    }

    const topic = `SRMS/${normalizedDeviceId}/${CONFIG_ACTION_SUFFIX}`;
    const hvacPayload: Record<string, string> = {
      action: params.action,
    };

    if (params.action === 'set') {
      const normalizedMode = normalizeMode(params.mode);
      if (!normalizedMode) {
        throw new Error('Mode điều hòa không hợp lệ');
      }

      hvacPayload.mode = normalizedMode;
      hvacPayload.cyclical_time = toConfigString(params.cyclicalTime) ?? '0';
      hvacPayload.upper_threshold = formatConfigNumber(params.upperThreshold ?? 0);
      hvacPayload.lower_threshold = formatConfigNumber(params.lowerThreshold ?? 0);
    }

    const payloadText = JSON.stringify({ hvac: hvacPayload });
    this.client.publish(topic, encodePayload(payloadText), { qos: 0, retain: false });
  };

  private attachEvents = (client: MqttClient) => {
    client.on(MqttEvent.CONNECTING, () => {
      console.log('[MQTT] connecting', BROKER_URI);
    });

    client.on(MqttEvent.CONNECTED, () => {
      this.isConnected = true;
      console.log('[MQTT] connected', BROKER_URI);
      this.syncSubscriptions();
    });

    client.on(MqttEvent.SUBSCRIBED, (topic) => {
      console.log('[MQTT] subscribed', topic);
    });

    client.on(MqttEvent.MESSAGE_RECEIVED, (topic, payload) => {
      if (!this.desiredTopics.has(topic)) {
        return;
      }

      const id = parseMqttTopicId(topic);
      if (!id) {
        return;
      }

      const payloadText = decodePayload(payload);
      const updatePayload = parseUpdatePayload(id, topic, payloadText);
      EventBus.fireEvent(MQTT_DEVICE_UPDATE, updatePayload);

      if (topic.endsWith(`/${CONFIG_SUFFIX}`)) {
        const configResponsePayload = parseConfigResponsePayload(id, topic, payloadText);
        EventBus.fireEvent(MQTT_CONFIG_RESPONSE, configResponsePayload);
      }
    });

    client.on(MqttEvent.CONNECTION_COMPLETE, (serverURI, reconnect) => {
      this.isConnected = true;
      console.log('[MQTT] connection complete', serverURI, reconnect ? 'reconnect' : 'initial');
      this.syncSubscriptions();
    });

    client.on(MqttEvent.CONNECTION_LOST, (errorMsg, errorCode) => {
      this.isConnected = false;
      console.log('[MQTT] connection lost', errorMsg || '', errorCode || '');
    });

    client.on(MqttEvent.EXCEPTION, (errorMsg, errorCode) => {
      console.log('[MQTT] exception', errorMsg || '', errorCode || '');
    });

    client.on(MqttEvent.DISCONNECTED, () => {
      this.isConnected = false;
      console.log('[MQTT] disconnected');
    });

    client.on(MqttEvent.CLOSED, () => {
      this.isConnected = false;
      console.log('[MQTT] closed');
    });
  };

  connect = () => {
    if (this.isConnected) {
      return;
    }

    if (this.connectingPromise) {
      return;
    }

    if (!this.client) {
      this.client = new MqttClient(this.buildOptions());
    }

    const session = this.activeSession;
    const currentClient = this.client;

    this.connectingPromise = (async () => {
      if (!this.initialized) {
        await currentClient.init();
        if (session !== this.activeSession || this.client !== currentClient) {
          return;
        }
        this.attachEvents(currentClient);
        this.initialized = true;
      }

      if (session !== this.activeSession || this.client !== currentClient) {
        return;
      }

      currentClient.connect();
    })()
      .catch((error: any) => {
        console.log('[MQTT] connect error', error?.message || error);
      })
      .finally(() => {
        this.connectingPromise = null;
      });
  };

  disconnect = () => {
    this.activeSession += 1;

    if (this.client) {
      try {
        this.client.end(true);
      } catch (error: any) {
        console.log('[MQTT] disconnect error', error?.message || error);
      }
    }

    this.client = null;
    this.initialized = false;
    this.connectingPromise = null;
    this.isConnected = false;
    this.subscribedTopics = new Set<string>();
    this.desiredTopics = new Set<string>();
  };
}

export default new MqttService();


