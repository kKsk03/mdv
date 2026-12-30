import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { MdvChoiceModelValue, MdvChoiceValue } from './choice.types'

export interface MdvChoiceRegistration {
  id: string
  value: Ref<MdvChoiceValue>
  input: Ref<HTMLInputElement | null>
  disabled: ComputedRef<boolean>
}

export interface MdvChoiceGroupContext {
  model: Ref<MdvChoiceModelValue>
  name: ComputedRef<string | undefined>
  form: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  register(choice: MdvChoiceRegistration): () => void
  tabIndex(id: string, disabled: boolean): number
  isRequired(id: string, disabled: boolean): boolean
  select(value: MdvChoiceValue): void
  handleKeydown(id: string, event: KeyboardEvent): void
}

export const mdvChoiceGroupKey: InjectionKey<MdvChoiceGroupContext> = Symbol('mdv-choice-group')
