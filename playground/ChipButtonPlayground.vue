<script setup lang="ts">
import { computed, ref } from 'vue'
import key from '@iconify-icons/material-symbols/key'
import { MdvButton, MdvCheckbox, MdvChipButton, MdvIcon } from '@/index'
import type { MdvChipButtonAppearance, MdvChipButtonColor, MdvChipButtonShape } from '@/index'

const shape = ref<MdvChipButtonShape>('round')
const appearance = ref<MdvChipButtonAppearance>('tonal')
const size = ref<'standard' | 'compact' | 'custom'>('standard')
const surfaceHeight = ref('40px')
const labelSize = ref('')
const paddingInline = ref('')
const color = ref<MdvChipButtonColor | ''>('')
const disabled = ref(false)
const border = ref(true)
const activations = ref(0)
const submissions = ref(0)

const shapes = [
  { value: 'square', label: '小圆角' },
  { value: 'round', label: '药丸形' },
] as const
const appearances = [
  { value: 'default', label: '默认' },
  { value: 'tonal', label: '填色' },
] as const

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

const previewProps = computed(() => ({
  shape: shape.value,
  appearance: appearance.value,
  size: size.value === 'custom' ? surfaceHeight.value || '40px' : size.value,
  labelSize: labelSize.value || undefined,
  paddingInline: paddingInline.value || undefined,
  color: color.value || undefined,
  border: border.value,
  disabled: disabled.value,
}))

function resetCounters() {
  activations.value = 0
  submissions.value = 0
}
</script>

<template>
  <div class="space-y-8">
    <section aria-labelledby="chip-button-controls-title" class="space-y-4">
      <h2 id="chip-button-controls-title" class="text-mdv-title-large">外观与交互</h2>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          形状
          <select v-model="shape" class="playground-control min-w-0">
            <option v-for="item in shapes" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </label>
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          外观
          <select v-model="appearance" class="playground-control min-w-0">
            <option v-for="item in appearances" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </label>
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          尺寸
          <select v-model="size" class="playground-control min-w-0">
            <option value="standard">标准（32 px）</option>
            <option value="compact">紧凑（28 px）</option>
            <option value="custom">自定义</option>
          </select>
        </label>
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          颜色
          <select v-model="color" class="playground-control min-w-0">
            <option value="">默认主题色</option>
            <option v-for="item in colors" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <label v-if="size === 'custom'" class="grid min-w-0 gap-1 text-mdv-label-medium">
          可见高度
          <input
            v-model="surfaceHeight"
            type="text"
            class="playground-control min-w-0"
            placeholder="40px"
          />
        </label>
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          文字大小
          <input
            v-model="labelSize"
            type="text"
            class="playground-control min-w-0"
            placeholder="跟随尺寸预设"
          />
        </label>
        <label class="grid min-w-0 gap-1 text-mdv-label-medium">
          左右内边距
          <input
            v-model="paddingInline"
            type="text"
            class="playground-control min-w-0"
            placeholder="跟随尺寸预设"
          />
        </label>
      </div>
      <div class="flex flex-wrap gap-x-4">
        <MdvCheckbox v-model="border" label="显示边框" />
        <MdvCheckbox v-model="disabled" label="禁用按钮和链接" />
      </div>
      <form
        class="space-y-2 rounded-mdv-large border border-mdv-outline-variant p-4"
        aria-label="ChipButton 表单与链接预览"
        @submit.prevent="submissions++"
      >
        <div class="flex flex-wrap items-center gap-x-3">
          <MdvChipButton v-bind="previewProps" @click="activations++">
            <template #leading><MdvIcon :icon="key" /></template>
            找回密码
          </MdvChipButton>
          <MdvChipButton v-bind="previewProps" href="#chip-button-help">查看帮助</MdvChipButton>
          <MdvButton variant="text" @click="resetCounters">重置计数</MdvButton>
        </div>
        <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
          按钮触发 {{ activations }} 次，表单提交 {{ submissions }} 次。
        </p>
      </form>
    </section>

    <section aria-labelledby="chip-button-shape-title" class="space-y-4">
      <h2 id="chip-button-shape-title" class="text-mdv-title-large">形状与填色对照</h2>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <template v-for="form in shapes" :key="form.value">
          <div
            v-for="fill in appearances"
            :key="fill.value"
            class="min-w-0 rounded-mdv-medium border border-mdv-outline-variant p-3"
          >
            <h3 class="text-mdv-label-large">{{ form.label }} · {{ fill.label }}</h3>
            <div class="flex flex-wrap gap-x-2">
              <MdvChipButton
                :shape="form.value"
                :appearance="fill.value"
                :aria-label="`${form.label}${fill.label}示例，查看帮助`"
                size="compact"
                href="#chip-button-help"
              >
                查看帮助
              </MdvChipButton>
              <MdvChipButton :shape="form.value" :appearance="fill.value" size="compact" disabled>
                禁用
              </MdvChipButton>
            </div>
          </div>
        </template>
      </div>
      <p
        id="chip-button-help"
        tabindex="-1"
        class="text-mdv-body-small text-mdv-on-surface-variant"
      >
        用 Tab 检查有边框和无边框时的焦点环。按钮可用 Enter 或空格触发，链接可用 Enter 跳到此处。
      </p>
    </section>
  </div>
</template>
