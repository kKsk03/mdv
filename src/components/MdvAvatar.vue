<script setup lang="ts">
import { computed } from 'vue'
import type { MdvAvatarProps } from './avatar.types'

defineOptions({ name: 'MdvAvatar' })

const props = withDefaults(defineProps<MdvAvatarProps>(), {
  alt: '',
  size: 'm',
  shape: 'round',
})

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
}))
</script>

<template>
  <img
    class="mdv-avatar"
    :class="`mdv-avatar--${props.shape}`"
    :style="dimensions"
    :src="props.src"
    :alt="props.alt"
  />
</template>
