<script setup lang="ts">
import { computed, onDeactivated, useAttrs, useTemplateRef, watch } from 'vue'
import type { VNode } from 'vue'
import { resolveChipButtonColor } from './button-color'
import { useButtonRipple } from './button-ripple'
import type {
  MdvChipButtonAppearance,
  MdvChipButtonColor,
  MdvChipButtonLength,
  MdvChipButtonShape,
  MdvChipButtonSize,
} from './chip-button.types'

defineOptions({ name: 'MdvChipButton', inheritAttrs: false })

defineSlots<{
  default?(): VNode[]
  leading?(): VNode[]
}>()

const props = withDefaults(
  defineProps<{
    size?: MdvChipButtonSize
    labelSize?: MdvChipButtonLength
    paddingInline?: MdvChipButtonLength
    label?: string
    border?: boolean
    color?: MdvChipButtonColor
    appearance?: MdvChipButtonAppearance
    shape?: MdvChipButtonShape
    disabled?: boolean
    /** 提供 href（包括空字符串）时使用原生链接。 */
    href?: string
  }>(),
  {
    size: 'standard',
    label: '',
    border: true,
    appearance: 'default',
    shape: 'square',
    disabled: false,
  },
)

const attrs = useAttrs()
const root = useTemplateRef<HTMLButtonElement | HTMLAnchorElement>('root')
const surface = useTemplateRef<HTMLSpanElement>('surface')
const isLink = computed(() => props.href !== undefined)
const colors = computed(() => resolveChipButtonColor(props.color))
const showBorder = computed(() => props.border)
const presetSize = computed(() =>
  props.size === 'standard' || props.size === 'compact' ? props.size : undefined,
)

function cssLength(value: MdvChipButtonLength): string {
  return typeof value === 'number' ? `${value}px` : value
}

const sizingStyle = computed(() => ({
  ...(presetSize.value ? {} : { '--mdv-chip-button-surface-size': cssLength(props.size) }),
  ...(props.labelSize === undefined
    ? {}
    : { '--mdv-chip-button-font-size': cssLength(props.labelSize) }),
  ...(props.paddingInline === undefined
    ? {}
    : { '--mdv-chip-button-inline-space': cssLength(props.paddingInline) }),
}))
const activationListener =
  /^on(?:click|auxclick|dblclick|keydown|keyup|keypress)(?:once|capture|passive)*$/i

function nativeDisabled() {
  return props.disabled || !!root.value?.matches(':disabled')
}

const { ripple, showRipple, releaseRipple, finishRipple } = useButtonRipple({
  disabled: nativeDisabled,
  isLink: () => isLink.value,
  surface: () => surface.value,
})

function rootAttrs() {
  const result = { ...attrs }

  if (props.disabled) {
    for (const key of Object.keys(result)) {
      if (activationListener.test(key)) delete result[key]
    }

    if (isLink.value) {
      result.role = 'link'
      result.tabindex = -1
      result['aria-disabled'] = 'true'
    }
  }

  return result
}

function preventDisabledActivation(event: Event) {
  if (!props.disabled) return

  if (event.type.startsWith('key')) {
    const key = (event as KeyboardEvent).key
    if (key !== 'Enter' && key !== ' ') return
  }

  event.preventDefault()
  event.stopImmediatePropagation()
}

onDeactivated(() => {
  ripple.value = null
})

if (import.meta.env.DEV) {
  watch(
    () => props.color,
    (color) => {
      if (color !== undefined && !colors.value) {
        console.warn(
          '[MDV] MdvChipButton: unsupported color. Use a theme color or a #RGB/#RRGGBB seed.',
        )
      }
    },
    { immediate: true },
  )
}

defineExpose({
  focus: (options?: FocusOptions) => root.value?.focus(options),
  blur: () => root.value?.blur(),
})
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    ref="root"
    :style="[colors, sizingStyle]"
    v-bind="rootAttrs()"
    :href="isLink && !props.disabled ? props.href : undefined"
    :type="isLink ? undefined : 'button'"
    :disabled="!isLink && props.disabled ? true : undefined"
    :class="[
      'mdv-chip-button',
      `mdv-chip-button--${presetSize ?? 'custom-size'}`,
      {
        'mdv-chip-button--borderless': !showBorder,
        'mdv-chip-button--colored': !!colors,
        'mdv-chip-button--tonal': props.appearance === 'tonal',
        'mdv-chip-button--round': props.shape === 'round',
        'mdv-chip-button--disabled': props.disabled,
      },
    ]"
    @click.capture="preventDisabledActivation"
    @auxclick.capture="preventDisabledActivation"
    @dblclick.capture="preventDisabledActivation"
    @keydown.capture="preventDisabledActivation"
    @keyup.capture="preventDisabledActivation"
    @keydown.enter="showRipple"
    @keydown.space="showRipple"
    @keyup="releaseRipple"
    @pointerdown="showRipple"
    @pointerup="releaseRipple"
    @pointerleave="releaseRipple"
    @pointercancel="releaseRipple"
    @blur="releaseRipple"
  >
    <span ref="surface" class="mdv-chip-button__surface" aria-hidden="true">
      <span
        v-if="ripple"
        :key="ripple.key"
        class="mdv-chip-button__ripple"
        :class="{ 'mdv-chip-button__ripple--released': ripple.released }"
        @animationend="finishRipple"
      >
        <span
          class="mdv-chip-button__ripple-wave"
          :style="{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            width: `${ripple.size}px`,
            height: `${ripple.size}px`,
          }"
        />
      </span>
    </span>
    <span v-if="$slots.leading" class="mdv-chip-button__leading" aria-hidden="true" inert>
      <slot name="leading" />
    </span>
    <span class="mdv-chip-button__label"
      ><slot>{{ props.label }}</slot></span
    >
  </component>
</template>
