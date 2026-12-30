<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import type { VNode } from 'vue'
import { resolveButtonColor } from './button-color'
import { useButtonRipple } from './button-ripple'
import type {
  MdvButtonColor,
  MdvButtonShape,
  MdvButtonSize,
  MdvButtonType,
  MdvButtonVariant,
} from './button.types'

defineOptions({ name: 'MdvButton', inheritAttrs: false })

defineSlots<{
  default?(): VNode[]
  leading?(): VNode[]
  trailing?(): VNode[]
}>()

const props = withDefaults(
  defineProps<{
    variant?: MdvButtonVariant
    /** 主题／语义预设或十六进制种子色；省略时保持当前变体的官方默认配色。 */
    color?: MdvButtonColor
    size?: MdvButtonSize
    shape?: MdvButtonShape
    /** 原生按钮类型；默认为 button，避免意外提交表单。 */
    type?: MdvButtonType
    disabled?: boolean
    /** 显示指示器与标签，按当前内容自然布局；不自动禁用或阻止点击。 */
    loading?: boolean
    /** 加载标签；未提供时沿用默认插槽。 */
    loadingText?: string
    /** 开启 filled／tonal 的悬停阴影及 elevated 的悬停阴影升级。 */
    hoverShadow?: boolean
    fullWidth?: boolean
  }>(),
  {
    variant: 'filled',
    size: 's',
    shape: 'round',
    type: 'button',
    disabled: false,
    loading: false,
    hoverShadow: false,
    fullWidth: false,
  },
)

const attrs = useAttrs()
const hasLoadingText = computed(() => props.loadingText !== undefined)
const buttonColors = computed(() => resolveButtonColor(props.color))

if (import.meta.env.DEV) {
  watch(
    () => props.color,
    (color) => {
      if (color !== undefined && !buttonColors.value) {
        console.warn(
          '[MDV] MdvButton: color must be primary, secondary, tertiary, success, warning, error, info, or a #RGB/#RRGGBB seed. Using the default colors.',
        )
      }
    },
    { immediate: true },
  )
}

const { ripple, showRipple, releaseRipple, finishRipple } = useButtonRipple({
  disabled: () => props.disabled,
  isLink: () => false,
})

function rootAttrs() {
  const result = { ...attrs }
  delete result.href
  if (props.loading) result['aria-busy'] = 'true'

  return result
}
</script>

<template>
  <button
    :style="buttonColors"
    v-bind="rootAttrs()"
    :type="props.type"
    :disabled="props.disabled"
    :class="[
      'mdv-button inline-flex items-center justify-center',
      `mdv-button--${props.variant}`,
      `mdv-button--${props.size}`,
      `mdv-button--${props.shape}`,
      {
        'mdv-button--colored': !!buttonColors,
        'mdv-button--disabled': props.disabled,
        'mdv-button--full-width': props.fullWidth,
        'mdv-button--hover-shadow': props.hoverShadow,
      },
    ]"
    @pointerdown="showRipple"
    @pointerup="releaseRipple"
    @pointerleave="releaseRipple"
    @pointercancel="releaseRipple"
    @keydown="showRipple"
    @keyup="releaseRipple"
    @blur="releaseRipple"
  >
    <span
      v-if="ripple"
      :key="ripple.key"
      class="mdv-button__ripple"
      :class="{ 'mdv-button__ripple--released': ripple.released }"
      aria-hidden="true"
      @animationend="finishRipple"
    >
      <span
        class="mdv-button__ripple-wave"
        :style="{
          left: `${ripple.x}px`,
          top: `${ripple.y}px`,
          width: `${ripple.size}px`,
          height: `${ripple.size}px`,
        }"
      />
    </span>
    <span class="mdv-button__content">
      <span v-if="props.loading" class="mdv-button__spinner" aria-hidden="true" />
      <span v-else-if="$slots.leading" class="mdv-button__icon" aria-hidden="true">
        <slot name="leading" />
      </span>
      <span v-show="!props.loading || !hasLoadingText" class="mdv-button__label">
        <slot />
      </span>
      <span
        v-if="props.loading && props.loadingText"
        class="mdv-button__label mdv-button__loading-label"
      >
        {{ props.loadingText }}
      </span>
      <span v-if="$slots.trailing && !props.loading" class="mdv-button__icon" aria-hidden="true">
        <slot name="trailing" />
      </span>
    </span>
  </button>
</template>
