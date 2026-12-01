import { PreferenceType } from '@nemo-k-org/littlefs-wasm-preferences'

export interface Firmware {
  legend: string;
  url: string|null;
  relatedSensorParameterKeys: SensorParameterKey[];
}

export type OperationMode = 'both' | 'program' | 'settings'
export type SensorType = 'test' | 'tempds18b20' | 'tempmax6675' | 'gnssneo6mv2' | 'gnssneo6mv2_udp' | 'adctanklevel'
export type SensorParameterKey = 'hostname' | 'admpass' | 'ssid' | 'ssidpass' | 'delay' | 'key' | 'srvhost' | 'srvport' | 'srvtoken' | 'adctank0' | 'adctank1'

export type Firmwares = Record<SensorType, Firmware>

export interface SensorParameterDefinition {
  label: string;
  helpHTML: string;
  type: PreferenceType;
  default: number | string;
}

export type SensorParameterDefinitions = Record<SensorParameterKey, SensorParameterDefinition>
