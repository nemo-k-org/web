import * as m from './lib/MQuery'

import { OperationMode, SensorType, Firmwares, SensorParameterDefinitions } from './types'
import { SensorParameters, SensorParameter } from './SensorParameters'
import FirmwareUploader from './Component/FirmwareUploader'
import DebugTerminal from './DebugTerminal'

const UPLOAD_BUTTON_LABELS: Record<OperationMode, string> = {
  both: 'Upload Program and Settings',
  program: 'Upload Program',
  settings: 'Upload Settings'
}

class ProgramUploader {
  firmwares: Firmwares
  debugTerminal: DebugTerminal
  sensorParameters: SensorParameters

  constructor (firmwares: Firmwares, sensorParameterDefinitions: SensorParameterDefinitions, debugTerminal: DebugTerminal) {
    this.firmwares = firmwares
    this.debugTerminal = debugTerminal

    this.sensorParameters = new SensorParameters(sensorParameterDefinitions)

    window.addEventListener('load', () => {
      this.renderForm()
      this.activateButtons()
    })
  }

  renderForm = () => {
    const sensorTypeArea = document.querySelector<HTMLElement>('#sensorTypeArea')
    if (sensorTypeArea) {
      this.renderSensorTypes(sensorTypeArea)
    }

    const sensorParameterArea = document.querySelector<HTMLElement>('#sensorParameterArea')
    if (sensorParameterArea) {
      this.sensorParameters.renderFields(sensorParameterArea)
    }
  }

  renderSensorTypes = (container: HTMLElement) => {
    (Object.keys(this.firmwares) as SensorType[]).forEach((sensorType, index) => {
      const id = `sensorType-${sensorType}`

      const check = document.createElement('div')
      check.className = 'form-check'

      const input = document.createElement('input')
      input.className = 'form-check-input radioSensorType'
      input.type = 'radio'
      input.name = 'sensorType'
      input.id = id
      input.value = sensorType
      input.checked = index === 0

      const label = document.createElement('label')
      label.className = 'form-check-label'
      label.htmlFor = id
      label.textContent = this.firmwares[sensorType].legend

      check.append(input, label)
      container.append(check)
    })
  }

  activateButtons = () => {
    m.OnEvent('.radioSensorType', 'change', this.onSensorTypeChange)

    m.OnEvent('.radioOperationMode', 'change', this.onOperationModeChange)

    m.OnClick('#buttonUploadProgram', this.uploadProgramAndSensorParameters)

    if (!('serial' in navigator)) {
      m.Show('#browserWarningSerialSupport')
    }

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
    const sensorType: SensorType | null = this.getCurrentSensorType()

    if (sensorType === null || !(sensorType in this.firmwares)) {
      return []
    }

    return this.sensorParameters.getParameters(this.firmwares[sensorType].relatedSensorParameterKeys)
  }

  onSensorTypeChange = () => {
    const newSensorType: SensorType | null = this.getCurrentSensorType()

    if (newSensorType === null) {
      return
    }

    if (newSensorType in this.firmwares) {
      this.sensorParameters.showFields(this.firmwares[newSensorType].relatedSensorParameterKeys)
    }
  }

  onOperationModeChange = () => {
    const newOperationMode: OperationMode | null = this.getCurrentOperationMode()

    if (newOperationMode === null) {
      return
    }

    m.Hide('.labelUpload')

    if (newOperationMode in UPLOAD_BUTTON_LABELS) {
      m.SetText('#buttonUploadProgram', UPLOAD_BUTTON_LABELS[newOperationMode])
    }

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

    // The settings step is hidden in program mode, so the upload step moves up
    m.SetText('#stepUploadNumber', newOperationMode === 'program' ? '3' : '4')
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
