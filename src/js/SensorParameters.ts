import { PreferenceType } from '@nemo-k-org/littlefs-wasm-preferences'

import * as m from './lib/MQuery'
import { SensorParameterKey, SensorParameterDefinitions } from './types'

export interface SensorParameter {
  key: SensorParameterKey;
  value: string | number | null;
  type: PreferenceType;
}

const FIELD_CLASS = 'sensorParameter'

const inputId = (key: SensorParameterKey): string => `sensorParameter-${key}`

export class SensorParameters {
  definitions: SensorParameterDefinitions

  constructor (definitions: SensorParameterDefinitions) {
    this.definitions = definitions
  }

  // Creates a (hidden) form field for every defined parameter
  renderFields = (container: HTMLElement) => {
    for (const key of Object.keys(this.definitions) as SensorParameterKey[]) {
      const definition = this.definitions[key]
      const id = inputId(key)

      const group = document.createElement('div')
      group.className = `form-group ${FIELD_CLASS}`
      group.dataset.parameterKey = key
      group.style.display = 'none'

      const label = document.createElement('label')
      label.htmlFor = id
      label.textContent = definition.label

      const input = document.createElement('input')
      input.type = 'text'
      input.className = 'form-control'
      input.id = id
      input.setAttribute('aria-describedby', `${id}-help`)

      const help = document.createElement('small')
      help.id = `${id}-help`
      help.className = 'form-text text-muted'
      help.innerHTML = definition.helpHTML

      group.append(label, input, help)
      container.append(group)
    }
  }

  showFields = (keys: SensorParameterKey[]) => {
    m.Hide(`.${FIELD_CLASS}`)
    for (const key of keys) {
      m.Show(`.${FIELD_CLASS}[data-parameter-key="${key}"]`)
    }
  }

  getParameters = (keys: SensorParameterKey[]): SensorParameter[] => {
    return keys.map((key) => {
      const value = m.GetFormInputValue(`#${inputId(key)}`)

      return {
        key,
        value: value === '' ? null : value,
        type: this.definitions[key].type
      }
    })
  }
}
