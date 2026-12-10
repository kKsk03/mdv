<script setup lang="ts">
import { ref } from 'vue'
import key from '@iconify-icons/material-symbols/key'
import { MdvButton, MdvChipButton, MdvIcon } from '@/index'
import type { MdvChipButtonColor, MdvChipButtonSize } from '@/index'

const size = ref<'standard' | 'compact' | 'custom'>('standard')
const surfaceHeight = ref('40px')
const labelSize = ref('14px')
const paddingInline = ref('16px')
const color = ref<MdvChipButtonColor>('primary')
const disabled = ref(false)
const border = ref(true)
const activations = ref(0)

const colors: MdvChipButtonColor[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  '#006c4c',
]
</script>

<template>
  <div class="space-y-6">
    <section aria-labelledby="chip-button-controls-title" class="space-y-3">
      <h2 id="chip-button-controls-title" class="text-mdv-title-large">尺寸与状态</h2>
      <div class="flex flex-wrap items-end gap-4">
        <label class="grid gap-1 text-mdv-label-medium">
          尺寸
          <select
            v-model="size"
            class="rounded-md border border-mdv-outline bg-mdv-surface px-3 py-2"
          >
            <option value="standard">Standard</option>
            <option value="compact">Compact</option>
            <option value="custom">Custom</option>
          </select>
        </label>
        <label class="grid gap-1 text-mdv-label-medium">
          可见高度
          <input
            v-model="surfaceHeight"
            type="text"
            class="rounded-md border border-mdv-outline bg-mdv-surface px-3 py-2"
            aria-label="ChipButton 可见高度"
          />
        </label>
        <label class="grid gap-1 text-mdv-label-medium">
          文字大小
          <input
            v-model="labelSize"
            type="text"
            class="rounded-md border border-mdv-outline bg-mdv-surface px-3 py-2"
            aria-label="ChipButton 文字大小"
          />
        </label>
        <label class="grid gap-1 text-mdv-label-medium">
          左右内边距
          <input
            v-model="paddingInline"
            type="text"
            class="rounded-md border border-mdv-outline bg-mdv-surface px-3 py-2"
            aria-label="ChipButton 左右内边距"
          />
        </label>
        <label class="grid gap-1 text-mdv-label-medium">
          颜色
          <select
            v-model="color"
            class="rounded-md border border-mdv-outline bg-mdv-surface px-3 py-2"
          >
            <option v-for="item in colors" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <label class="flex min-h-12 items-center gap-2 text-mdv-label-medium">
          <input v-model="border" type="checkbox" />
          显示边框
        </label>
        <label class="flex min-h-12 items-center gap-2 text-mdv-label-medium">
          <input v-model="disabled" type="checkbox" />
          Disabled
        </label>
      </div>
    </section>

    <section aria-labelledby="chip-button-examples-title" class="space-y-3">
      <h2 id="chip-button-examples-title" class="text-mdv-title-large">操作与链接</h2>
      <div class="flex flex-wrap items-center gap-3">
        <MdvChipButton
          :size="size === 'custom' ? surfaceHeight : (size as MdvChipButtonSize)"
          :label-size="labelSize"
          :padding-inline="paddingInline"
          :color="color"
          :border="border"
          :disabled="disabled"
          @click="activations++"
        >
          <template #leading><MdvIcon :icon="key" /></template>
          找回密码
        </MdvChipButton>
        <MdvChipButton :border="border" size="compact" href="#chip-button-help">
          查看帮助
        </MdvChipButton>
        <MdvChipButton size="compact" disabled>不可用</MdvChipButton>
        <MdvButton variant="text" @click="activations = 0">重置计数</MdvButton>
      </div>
      <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
        已触发 {{ activations }} 次
      </p>
      <p id="chip-button-help" class="text-mdv-body-small text-mdv-on-surface-variant">
        链接保留原生导航行为，按钮默认不会提交表单。
      </p>
    </section>
  </div>
</template>
