import * as m from './lib/MQuery'

import { OperationMode, SensorType, Firmwares } from './types'
import { SensorParameters, SensorParameter } from './SensorParameters'
import FirmwareUploader from './Component/FirmwareUploader'
import DebugTerminal from './DebugTerminal'

class ProgramUploader {
  firmwares: Firmwares
  debugTerminal: DebugTerminal
  sensorParameters: SensorParameters

  constructor (firmwares: Firmwares, debugTerminal: DebugTerminal) {
    this.firmwares = firmwares
    this.debugTerminal = debugTerminal

    this.sensorParameters = new SensorParameters()

    window.addEventListener('load', () => {
      this.activateButtons()
    })
  }

  activateButtons = () => {
    m.OnEvent('.radioSensorType', 'change', this.onSensorTypeChange)

    m.OnEvent('.radioOperationMode', 'change', this.onOperationModeChange)

    m.OnClick('#buttonUploadProgram', this.uploadProgramAndSensorParameters)

    this.onSensorTypeChange()
    this.onOperationModeChange()
  }

  getCurrentSensorType = (): SensorType | null => {
    return m.GetFormRadioValue('sensorType') as SensorType
  }

  getCurrentOperationMode = (): OperationMode | null => {
    return m.GetFormRadioValue('operationMode') as OperationMode
  }

  getCurrentSensorFirmwareURL = (): string | null => {
    const sensorType: SensorType | null = this.getCurrentSensorType()

    if (sensorType === null) {
      return null
    }

    if (sensorType in this.firmwares) {
      return this.firmwares[sensorType].url
    }

    return null
  }

  getCurrentSensorParameters = (): SensorParameter[] => {
    return this.sensorParameters.getParameters()
  }

  onSensorTypeChange = () => {
    const newSensorType: SensorType | null = this.getCurrentSensorType()

    if (newSensorType === null) {
      return
    }

    if (newSensorType in this.firmwares) {
      m.Hide('.sensorParameter')
      m.Show('.sensorParameterCommon')
      m.Show(this.firmwares[newSensorType].uiParameterSelector)
    }
  }

  onOperationModeChange = () => {
    const newOperationMode: OperationMode | null = this.getCurrentOperationMode()

    if (newOperationMode === null) {
      return
    }

    m.Hide('.labelUpload')

    if (newOperationMode === 'program') {
      m.Show('#labelUploadProgram')
      m.Hide('#formSettings')
    } else if (newOperationMode === 'settings') {
      m.Show('#labelUploadSettings')
      m.Show('#formSettings')
    } else {
      m.Show('#labelUploadProgram')
      m.Show('#formSettings')
      if (newOperationMode !== 'both') {
        console.error(`Unknown operation mode: ${newOperationMode}`)
      }
    }
  }

  uploadProgramAndSensorParameters = async () => {
    const firmwareURL: string | null = this.getCurrentSensorFirmwareURL()

    if (firmwareURL === null) {
      return
    }

    const operationMode = this.getCurrentOperationMode()
    if (!operationMode) {
      return
    }

    const sensorParameters: SensorParameter[] = this.getCurrentSensorParameters()

    const firmwareUploader = new FirmwareUploader(this.debugTerminal.espLoaderTerminal)

    const firmwareUploaded = await firmwareUploader.uploadFirmware(firmwareURL, sensorParameters, operationMode)

    if (firmwareUploaded) {
      this.debugTerminal.espLoaderTerminal.writeLine('Program uploaded successfully. You may now disconnect your microcontroller from your computer.')
    } else {
      this.debugTerminal.espLoaderTerminal.writeLine('An error was encountered while uploading the program. See terminal for detailed error messages.')
    }
  }
}

export default ProgramUploader
