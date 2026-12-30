<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MdvButton, MdvChoice, MdvChoiceGroup } from '@/index'
import type { MdvChoiceColor, MdvChoiceModelValue } from '@/index'

const category = ref<MdvChoiceModelValue>('all')
const squareFilledCategory = ref<MdvChoiceModelValue>('all')
const roundFilledCategory = ref<MdvChoiceModelValue>('updates')
const squareTonalCategory = ref<MdvChoiceModelValue>('events')
const roundTonalCategory = ref<MdvChoiceModelValue>('all')
const squareOutlinedCategory = ref<MdvChoiceModelValue>('updates')
const roundOutlinedCategory = ref<MdvChoiceModelValue>('events')
const tonalColorExamples = reactive<
  Array<{ color: MdvChoiceColor; label: string; model: MdvChoiceModelValue }>
>([
  { color: 'primary', label: 'Primary', model: 'updates' },
  { color: 'secondary', label: 'Secondary', model: 'updates' },
  { color: 'tertiary', label: 'Tertiary', model: 'updates' },
  { color: 'success', label: 'Success', model: 'updates' },
  { color: 'warning', label: 'Warning', model: 'updates' },
  { color: 'error', label: 'Error', model: 'updates' },
  { color: 'info', label: 'Info', model: 'updates' },
  { color: '#006E2C', label: '自定义种子色 · #006E2C', model: 'updates' },
])
const spacingCategory = ref<MdvChoiceModelValue>('updates')
const themeCategory = ref<MdvChoiceModelValue>('all')
const disabledCategory = ref<MdvChoiceModelValue>('updates')
const selectedDisabledCategory = ref<MdvChoiceModelValue>('events')
const formCategory = ref<MdvChoiceModelValue>(null)
const formResult = ref('尚未提交。')

function submitForm(event: SubmitEvent) {
  const form = event.currentTarget as HTMLFormElement
  formResult.value = JSON.stringify([...new FormData(form).entries()])
}
</script>

<template>
  <div class="space-y-8">
    <section aria-labelledby="choice-basic-title" class="space-y-4">
      <h2 id="choice-basic-title" class="text-mdv-title-large">分类选择</h2>
      <p class="text-mdv-body-medium text-mdv-on-surface-variant">
        组件提供单选值与外观。列表筛选、分类请求或路由切换由使用页面决定。
      </p>
      <div class="max-w-2xl rounded-mdv-medium bg-mdv-surface-container-low p-5">
        <MdvChoiceGroup v-model="category" label="公告分类" name="category">
          <MdvChoice value="all" label="全部" />
          <MdvChoice value="updates" label="产品更新" />
          <MdvChoice value="events" label="活动" />
          <MdvChoice value="other" label="其他" />
        </MdvChoiceGroup>
        <p class="mt-3 text-mdv-body-small text-mdv-on-surface-variant" role="status">
          当前选择：{{ category }}
        </p>
      </div>
    </section>

    <section
      aria-labelledby="choice-variant-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-variant-title" class="text-mdv-title-large">变体与形状组合</h2>
      <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup v-model="squareFilledCategory" label="小圆角 · filled（默认）">
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="roundFilledCategory"
            shape="round"
            variant="filled"
            label="药丸形 · filled"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup v-model="squareTonalCategory" variant="tonal" label="小圆角 · tonal">
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="roundTonalCategory"
            shape="round"
            variant="tonal"
            label="药丸形 · tonal"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="squareOutlinedCategory"
            variant="outlined"
            label="小圆角 · outlined"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="roundOutlinedCategory"
            shape="round"
            variant="outlined"
            label="药丸形 · outlined"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="choice-colors-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-colors-title" class="text-mdv-title-large">多种填色</h2>
      <p class="text-mdv-body-medium text-mdv-on-surface-variant">
        提供主题色、语义色和自定义种子色。自定义种子色会按当前浅色或深色主题生成配对文字色。
      </p>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="sample in tonalColorExamples"
          :key="sample.color"
          class="rounded-mdv-medium bg-mdv-surface-container-low p-5"
        >
          <MdvChoiceGroup
            v-model="sample.model"
            shape="round"
            variant="tonal"
            :color="sample.color"
            :label="sample.label"
          >
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
            <MdvChoice value="all" label="全部" />
          </MdvChoiceGroup>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="choice-spacing-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-spacing-title" class="text-mdv-title-large">间距预设与自定义</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="spacingCategory"
            shape="round"
            spacing="compact"
            label="紧凑 · 8px"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="更新" />
            <MdvChoice value="events" label="活动" />
            <MdvChoice value="other" label="其他" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="spacingCategory"
            shape="round"
            spacing="standard"
            label="标准 · 横向 20px，换行 12px"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="更新" />
            <MdvChoice value="events" label="活动" />
            <MdvChoice value="other" label="其他" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="spacingCategory"
            shape="round"
            spacing="comfortable"
            label="宽松 · 横向 28px，换行 20px"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="更新" />
            <MdvChoice value="events" label="活动" />
            <MdvChoice value="other" label="其他" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="spacingCategory"
            shape="round"
            variant="tonal"
            spacing="0.5rem"
            label="自定义 · 0.5rem"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="更新" />
            <MdvChoice value="events" label="活动" />
            <MdvChoice value="other" label="其他" />
          </MdvChoiceGroup>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="choice-state-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-state-title" class="text-mdv-title-large">禁用状态与窄容器</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="max-w-xs rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="category"
            shape="round"
            variant="tonal"
            aria-label="窄容器中的公告分类"
          >
            <MdvChoice value="all" label="全部公告" />
            <MdvChoice value="updates" label="产品与版本更新" />
            <MdvChoice value="events" label="社区活动" />
            <MdvChoice value="other" label="其他" />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="disabledCategory"
            shape="round"
            variant="tonal"
            label="未选中选项禁用"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动（已禁用）" disabled />
            <MdvChoice value="other" label="其他（已禁用）" disabled />
          </MdvChoiceGroup>
        </div>
        <div class="rounded-mdv-medium bg-mdv-surface-container-low p-5">
          <MdvChoiceGroup
            v-model="selectedDisabledCategory"
            shape="round"
            variant="tonal"
            label="选中选项禁用"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动（已禁用）" disabled />
          </MdvChoiceGroup>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="choice-theme-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-theme-title" class="text-mdv-title-large">浅色与深色主题</h2>
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="mode in ['light', 'dark'] as const"
          :key="mode"
          :data-mdv-theme="mode"
          class="rounded-mdv-medium bg-mdv-surface p-5 text-mdv-on-surface"
        >
          <p class="mb-3 text-mdv-label-large">{{ mode }}</p>
          <MdvChoiceGroup
            v-model="themeCategory"
            shape="round"
            variant="tonal"
            spacing="compact"
            aria-label="主题中的公告分类"
          >
            <MdvChoice value="all" label="全部" />
            <MdvChoice value="updates" label="产品更新" />
            <MdvChoice value="events" label="活动" />
          </MdvChoiceGroup>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="choice-form-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="choice-form-title" class="text-mdv-title-large">原生表单与重置</h2>
      <form class="space-y-4" @submit.prevent="submitForm">
        <MdvChoiceGroup v-model="formCategory" name="category" label="请选择分类后提交" required>
          <MdvChoice value="all" label="全部" />
          <MdvChoice value="updates" label="产品更新" />
          <MdvChoice value="events" label="活动" />
        </MdvChoiceGroup>
        <div class="flex flex-wrap gap-3">
          <MdvButton type="submit">提交</MdvButton>
          <MdvButton type="reset" variant="outlined">重置</MdvButton>
        </div>
      </form>
      <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
        {{ formResult }}
      </p>
    </section>
  </div>
</template>
