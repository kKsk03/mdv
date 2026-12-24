<script setup lang="ts">
import { computed, useAttrs, useTemplateRef } from 'vue'
import { useButtonRipple } from './button-ripple'
import MdvAvatar from './MdvAvatar.vue'
import type { MdvAvatarButtonProps } from './avatar-button.types'

defineOptions({ name: 'MdvAvatarButton', inheritAttrs: false })

const props = withDefaults(defineProps<MdvAvatarButtonProps>(), {
  size: 'm',
  shape: 'round',
  type: 'button',
  disabled: false,
})

const attrs = useAttrs()
const root = useTemplateRef<HTMLButtonElement>('root')
const surface = useTemplateRef<HTMLSpanElement>('surface')
const presetSizes = new Map([
  ['s', '32px'],
  ['m', '40px'],
  ['l', '56px'],
])

function cssLength(value: string | number) {
  return typeof value === 'number' ? `${value}px` : value
}

const dimensions = computed(() => ({
  '--mdv-avatar-size':
    typeof props.size === 'string'
      ? (presetSizes.get(props.size) ?? props.size)
      : cssLength(props.size),
  '--mdv-avatar-radius': props.radius === undefined ? undefined : cssLength(props.radius),
  '--mdv-avatar-button-border-width':
    props.borderWidth === undefined ? undefined : cssLength(props.borderWidth),
}))

const { ripple, showRipple, releaseRipple, finishRipple } = useButtonRipple({
  disabled: () => props.disabled,
  isLink: () => false,
  surface: () => surface.value,
})
</script>

<template>
  <button
    ref="root"
    v-bind="attrs"
    :type="props.type"
    :disabled="props.disabled"
    :style="dimensions"
    :class="[
      'mdv-avatar-button',
      `mdv-avatar-button--${props.shape}`,
      { 'mdv-avatar-button--disabled': props.disabled },
    ]"
    @pointerdown="showRipple"
    @pointerup="releaseRipple"
    @pointerleave="releaseRipple"
    @pointercancel="releaseRipple"
    @keydown="showRipple"
    @keyup="releaseRipple"
    @blur="releaseRipple"
  >
    <span ref="surface" class="mdv-avatar-button__surface">
      <MdvAvatar
        :src="props.src"
        :size="props.size"
        :shape="props.shape"
        :radius="props.radius"
        alt=""
      />
      <span
        v-if="ripple"
        :key="ripple.key"
        class="mdv-avatar-button__ripple"
        :class="{ 'mdv-avatar-button__ripple--released': ripple.released }"
        aria-hidden="true"
        @animationend="finishRipple"
      >
        <span
          class="mdv-avatar-button__ripple-wave"
          :style="{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            width: `${ripple.size}px`,
            height: `${ripple.size}px`,
          }"
        />
      </span>
    </span>
  </button>
</template>
