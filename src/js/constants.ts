import { Firmwares } from './types'

export const FIRMWARES: Firmwares = {
  test: {
    legend: 'Test sensor',
    url: '/firmware/firmware_test_http.bin',
    uiParameterSelector: '.sensorParametertest',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass']
  },
  tempds18b20: {
    legend: 'Temperature sensor DS18B20',
    url: '/firmware/firmware_temp_ds18b20.bin',
    uiParameterSelector: '.sensorParameterDS18B20',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  tempmax6675: {
    legend: 'Temperature sensor MAX6675',
    url: '/firmware/firmware_temp_max6675.bin',
    uiParameterSelector: '.sensorParameterMAX6675',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  gnssneo6mv2: {
    legend: 'GNSS sensor NEO6MV2 (SignalK)',
    url: '/firmware/firmware_gnss_neo6mv2.bin',
    uiParameterSelector: '.sensorParameterGNSSneo6mv2',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  gnssneo6mv2_udp: {
    legend: 'GNSS sensor NEO6MV2 (UDP)',
    url: '/firmware/firmware_gnss_neo6mv2_udp.bin',
    uiParameterSelector: '.sensorParameterGNSSneo6mv2',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  adctanklevel: {
    legend: 'ADC Tanklevel sensor',
    url: '/firmware/firmware_adc_tanklevel.bin',
    uiParameterSelector: '.sensorParameterADCTanklevel',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport', 'adctank0', 'adctank1']
  }
}

import { SensorParameter } from './SensorParameters'

export const SENSOR_PARAMETERS: SensorParameter[] = [
  {
    htmlId: '#sensorParameterHostname',
    key: 'hostname',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterAdminPassword',
    key: 'admpass',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterSsid',
    key: 'ssid',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterSsidPassword',
    key: 'ssidpass',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterSensorDelay',
    key: 'delay',
    value: null,
    type: 'int',
  },
  {
    htmlId: '#sensorParameterKey',
    key: 'key',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterServerHost',
    key: 'srvhost',
    value: null,
    type: 'string',
  },
  {
    htmlId: '#sensorParameterServerPort',
    key: 'srvport',
    value: null,
    type: 'int',
  },
  {
    htmlId: '#sensorParameterServerToken',
    key: 'srvtoken',
    value: null,
    type: 'int',
  },
  {
    htmlId: '#sensorParameterADCTanklevel0',
    key: 'adctank0',
    value: null,
    type: 'int',
  },
  {
    htmlId: '#sensorParameterADCTanklevel100',
    key: 'adctank1',
    value: null,
    type: 'int',
  }
]
