<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useAttrs,
  useTemplateRef,
  watch,
} from 'vue'
import type { StyleValue, VNode } from 'vue'
import { resolveChoiceColor } from './button-color'
import { mdvChoiceGroupKey } from './choice-context'
import type { MdvChoiceGroupContext, MdvChoiceRegistration } from './choice-context'
import type {
  MdvChoiceColor,
  MdvChoiceModelValue,
  MdvChoiceShape,
  MdvChoiceSpacing,
  MdvChoiceSpacingPreset,
  MdvChoiceVariant,
  MdvChoiceValue,
} from './choice.types'

defineOptions({ name: 'MdvChoiceGroup', inheritAttrs: false })

defineSlots<{
  default?(): VNode[]
  label?(): VNode[]
}>()

const model = defineModel<MdvChoiceModelValue>({ default: null })
const props = withDefaults(
  defineProps<{
    name?: string
    label?: string
    disabled?: boolean
    required?: boolean
    shape?: MdvChoiceShape
    variant?: MdvChoiceVariant
    color?: MdvChoiceColor
    spacing?: MdvChoiceSpacing
  }>(),
  {
    label: '',
    disabled: false,
    required: false,
    shape: 'square',
    variant: 'filled',
    color: 'primary',
    spacing: 'standard',
  },
)

const attrs = useAttrs()
const fieldset = useTemplateRef<HTMLFieldSetElement>('fieldset')
const registrations = shallowRef<MdvChoiceRegistration[]>([])
const groupDisabled = computed(() => props.disabled || !!fieldset.value?.matches(':disabled'))
const choiceColors = computed(() => resolveChoiceColor(props.color))
const groupName = computed(() => props.name)
const groupForm = computed(() => (typeof attrs.form === 'string' ? attrs.form : undefined))
const spacingPresets: Record<MdvChoiceSpacingPreset, string> = {
  compact: '8px',
  standard: '12px 20px',
  comfortable: '20px 28px',
}
const optionSpacing = computed(() => {
  if (typeof props.spacing === 'number') {
    return `${Number.isFinite(props.spacing) ? Math.max(0, props.spacing) : 12}px`
  }

  return spacingPresets[props.spacing as MdvChoiceSpacingPreset] ?? props.spacing
})
const optionsStyle = computed<StyleValue>(() => ({ gap: optionSpacing.value }))
const orderedRegistrations = computed(() => {
  return [...registrations.value].sort((first, second) => {
    const firstElement = first.input.value
    const secondElement = second.input.value
    if (!firstElement || !secondElement || firstElement === secondElement) return 0
    const position = firstElement.compareDocumentPosition(secondElement)
    if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1
    if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1
    return 0
  })
})
const enabledRegistrations = computed(() =>
  orderedRegistrations.value.filter((choice) => !choice.disabled.value),
)
const selectedRegistration = computed(
  () =>
    enabledRegistrations.value.find((choice) => Object.is(choice.value.value, model.value)) ?? null,
)
const initialModel = model.value
let resetForm: HTMLFormElement | null = null
let disposed = false

function isSelected(choice: MdvChoiceRegistration) {
  return Object.is(choice.value.value, model.value)
}

function tabIndex(id: string, disabled: boolean) {
  if (disabled) return -1
  const target = selectedRegistration.value ?? enabledRegistrations.value[0]
  return target?.id === id ? 0 : -1
}

function isRequired(id: string, disabled: boolean) {
  return (
    props.required &&
    !disabled &&
    selectedRegistration.value === null &&
    enabledRegistrations.value[0]?.id === id
  )
}

function syncControls() {
  for (const choice of registrations.value) {
    const input = choice.input.value
    if (!input) continue
    input.checked = isSelected(choice)
    input.tabIndex = tabIndex(choice.id, choice.disabled.value)
    input.required = isRequired(choice.id, choice.disabled.value)
  }
}

function register(choice: MdvChoiceRegistration) {
  registrations.value = [
    ...registrations.value.filter((current) => current.id !== choice.id),
    choice,
  ]
  syncControls()
  return () => {
    registrations.value = registrations.value.filter((current) => current !== choice)
    syncControls()
  }
}

function select(value: MdvChoiceValue) {
  if (fieldset.value?.matches(':disabled')) return
  model.value = value
  void nextTick(syncControls)
}

function handleKeydown(id: string, event: KeyboardEvent) {
  if (event.defaultPrevented || fieldset.value?.matches(':disabled')) return
  const enabled = enabledRegistrations.value.filter(
    (choice) => !choice.input.value?.matches(':disabled'),
  )
  const currentIndex = enabled.findIndex((choice) => choice.id === id)
  if (currentIndex < 0) return

  let nextIndex = -1
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % enabled.length
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + enabled.length) % enabled.length
  } else if (event.key === 'Home') {
    nextIndex = 0
  } else if (event.key === 'End') {
    nextIndex = enabled.length - 1
  }

  if (nextIndex < 0) return
  const next = enabled[nextIndex]
  if (!next) return
  event.preventDefault()
  select(next.value.value)
  void nextTick(() => next.input.value?.focus())
}

function resetFromForm(event: Event) {
  const form = event.currentTarget as HTMLFormElement
  queueMicrotask(() => {
    if (disposed || event.defaultPrevented || resetForm !== form) return
    model.value = initialModel
    void nextTick(syncControls)
  })
}

function syncForm() {
  const nextForm = fieldset.value?.form ?? null
  if (nextForm === resetForm) return
  resetForm?.removeEventListener('reset', resetFromForm)
  resetForm = nextForm
  resetForm?.addEventListener('reset', resetFromForm)
}

function rootAttrs() {
  const result = { ...attrs }
  delete result.style
  return result
}

function groupStyle() {
  return attrs.style as StyleValue
}

const context: MdvChoiceGroupContext = {
  model,
  name: groupName,
  form: groupForm,
  disabled: groupDisabled,
  register,
  tabIndex,
  isRequired,
  select,
  handleKeydown,
}

provide(mdvChoiceGroupKey, context)

watch([model, registrations], syncControls)

onMounted(() => {
  syncControls()
  syncForm()
})

onUpdated(syncForm)

onBeforeUnmount(() => {
  disposed = true
  resetForm?.removeEventListener('reset', resetFromForm)
})
</script>

<template>
  <fieldset
    ref="fieldset"
    v-bind="rootAttrs()"
    :style="[groupStyle(), choiceColors]"
    :class="[
      'mdv-choice-group',
      `mdv-choice-group--${props.shape}`,
      `mdv-choice-group--${props.variant}`,
      { 'mdv-choice-group--disabled': props.disabled },
    ]"
    :disabled="props.disabled"
    role="radiogroup"
  >
    <legend v-if="props.label || $slots.label" class="mdv-choice-group__label">
      <slot name="label">{{ props.label }}</slot>
    </legend>
    <div class="mdv-choice-group__options" :style="optionsStyle">
      <slot />
    </div>
  </fieldset>
</template>
