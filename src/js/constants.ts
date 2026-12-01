import { Firmwares, SensorParameterDefinitions } from './types'

export const FIRMWARES: Firmwares = {
  test: {
    legend: 'Test sensor',
    url: '/firmware/firmware_test_http.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass']
  },
  tempds18b20: {
    legend: 'Temperature sensor DS18B20',
    url: '/firmware/firmware_temp_ds18b20.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  tempmax6675: {
    legend: 'Temperature sensor MAX6675',
    url: '/firmware/firmware_temp_max6675.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  gnssneo6mv2: {
    legend: 'GNSS sensor NEO6MV2 (SignalK)',
    url: '/firmware/firmware_gnss_neo6mv2.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  gnssneo6mv2_udp: {
    legend: 'GNSS sensor NEO6MV2 (UDP)',
    url: '/firmware/firmware_gnss_neo6mv2_udp.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport']
  },
  adctanklevel: {
    legend: 'ADC Tanklevel sensor',
    url: '/firmware/firmware_adc_tanklevel.bin',
    relatedSensorParameterKeys: ['hostname', 'admpass', 'ssid', 'ssidpass', 'delay', 'key', 'srvhost', 'srvport', 'adctank0', 'adctank1']
  }
}

// Form fields are rendered in this order
export const SENSOR_PARAMETERS: SensorParameterDefinitions = {
  ssid: {
    label: 'Your WiFi SSID',
    helpHTML: 'The network name of your yacht for sensor to connect. Valid characters are a-z, A-Z, 0-9, - and _.',
    type: 'string',
    default: 'nemok',
  },
  ssidpass: {
    label: 'Your WiFi password',
    helpHTML: 'The network password of your yacht for sensor to connect. Valid characters are a-z, A-Z, 0-9, - and _.',
    type: 'string',
    default: 'nemok',
  },
  hostname: {
    label: 'Sensor Name',
    helpHTML: 'Sensor name. This will be visible to SignalK server administrator and you can access the sensor using address <code>sensorname.local</code>. Valid characters are a-z, A-Z, 0-9, - and _.',
    type: 'string',
    default: 'defaultsensor',
  },
  admpass: {
    label: 'Sensor Administrator Password',
    helpHTML: 'Administrator password. If set, this password is required to access sensor admin web server. The username is always "admin". Valid characters are a-z, A-Z, 0-9, - and _.',
    type: 'string',
    default: '',
  },
  delay: {
    label: 'Sensor Delay',
    helpHTML: 'Delay in milliseconds between sensor value updates. Reasonable values start from 1000 where the sensor sends a new reading to server every second. Valid characters are 0-9.',
    type: 'int',
    default: 1000,
  },
  key: {
    label: 'SignalK Data Key',
    helpHTML: 'SignalK data key. Valid characters are a-z, A-Z, 0-9, -, _ and . (dot).',
    type: 'string',
    default: 'defaultkey',
  },
  srvhost: {
    label: 'Server IP',
    helpHTML: 'SignalK Server IP address. This an IPv4 of your SignalK server (e.g. 192.168.0.20). Valid characters are 0-9 and . (dot).',
    type: 'string',
    default: '',
  },
  srvport: {
    label: 'Server Port Number',
    helpHTML: 'SignalK Server Port number. This is typically 80 or 3000. Valid characters are 0-9.',
    type: 'int',
    default: 3000,
  },
  srvtoken: {
    label: 'Server Token',
    helpHTML: 'SignalK Server token. Typically you leave this empty as the server gives this to the sensor when you accept the sensor to access the server.',
    type: 'string',
    default: '',
  },
  adctank0: {
    label: 'Tank Level 0 %',
    helpHTML: 'ADC Tanklevel resistance when tank is empty (0 %). Valid characters are 0-9.',
    type: 'int',
    default: 0,
  },
  adctank1: {
    label: 'Tank Level 100 %',
    helpHTML: 'ADC Tanklevel resistance when tank is full (100 %). Valid characters are 0-9.',
    type: 'int',
    default: 300,
  },
}
