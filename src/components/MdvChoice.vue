<script setup lang="ts">
import {
  computed,
  inject,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  toRef,
  useAttrs,
  useId,
  useTemplateRef,
} from 'vue'
import type { StyleValue, VNode } from 'vue'
import { mdvChoiceGroupKey } from './choice-context'
import type { MdvChoiceGroupContext } from './choice-context'
import type { MdvChoiceModelValue, MdvChoiceValue } from './choice.types'

defineOptions({ name: 'MdvChoice', inheritAttrs: false })

defineSlots<{ default?(): VNode[] }>()

const context = inject<MdvChoiceGroupContext | null>(mdvChoiceGroupKey, null)
const model = defineModel<MdvChoiceModelValue>({ default: null })
const props = withDefaults(
  defineProps<{
    value: MdvChoiceValue
    label?: string
    name?: string
    disabled?: boolean
    required?: boolean
  }>(),
  {
    label: '',
    disabled: false,
    required: false,
  },
)

const attrs = useAttrs()
const input = useTemplateRef<HTMLInputElement>('input')
const generatedId = `mdv-choice-${useId()}`
const choiceId = computed(() =>
  typeof attrs.id === 'string' && attrs.id.length > 0 ? attrs.id : generatedId,
)
const checked = computed(() =>
  context ? Object.is(context.model.value, props.value) : Object.is(model.value, props.value),
)
const disabledState = computed(() => props.disabled || !!context?.disabled.value)
const nativeRequired = computed(() =>
  context ? context.isRequired(generatedId, disabledState.value) : props.required,
)
const nativeTabIndex = computed(() =>
  context
    ? context.tabIndex(generatedId, disabledState.value)
    : typeof attrs.tabindex === 'number' || typeof attrs.tabindex === 'string'
      ? attrs.tabindex
      : undefined,
)
let unregister: (() => void) | undefined

function rootAttrs() {
  return {
    class: attrs.class,
    style: attrs.style as StyleValue,
    dir: typeof attrs.dir === 'string' ? attrs.dir : undefined,
    lang: typeof attrs.lang === 'string' ? attrs.lang : undefined,
  }
}

function inputAttrs() {
  const result = { ...attrs }
  for (const key of ['class', 'style', 'type', 'checked', 'defaultChecked', 'value']) {
    delete result[key]
  }
  result.id = choiceId.value
  result.name = context?.name.value ?? props.name ?? result.name
  if (context?.form.value !== undefined && result.form === undefined) {
    result.form = context.form.value
  }
  result.tabindex = nativeTabIndex.value
  return mergeProps(
    {
      onChange: handleChange,
      onKeydown: handleKeydown,
    },
    result,
  )
}

function handleChange() {
  if (disabledState.value) return
  if (context) {
    context.select(props.value)
  } else {
    model.value = props.value
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (disabledState.value) return
  context?.handleKeydown(generatedId, event)
}

onMounted(() => {
  if (!context) return
  unregister = context.register({
    id: generatedId,
    value: toRef(props, 'value'),
    input,
    disabled: disabledState,
  })
})

onBeforeUnmount(() => unregister?.())
</script>

<template>
  <label v-bind="rootAttrs()" class="mdv-choice" :class="{ 'mdv-choice--selected': checked }">
    <input
      ref="input"
      v-bind="inputAttrs()"
      class="mdv-choice__input"
      type="radio"
      :value="props.value"
      :checked="checked"
      :disabled="props.disabled"
      :required="nativeRequired"
    />
    <span class="mdv-choice__label"
      ><slot>{{ props.label }}</slot></span
    >
  </label>
</template>
