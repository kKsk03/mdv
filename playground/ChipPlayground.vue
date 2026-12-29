<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import calendarMonth from '@iconify-icons/material-symbols/calendar-month-outline'
import image from '@iconify-icons/material-symbols/image-outline'
import expandMore from '@iconify-icons/material-symbols/expand-more'
import cancel from '@iconify-icons/material-symbols/cancel-outline'
import { MdvButton, MdvChip, MdvChipSet, MdvIcon } from '@/index'
import type { MdvChipColor, MdvChipSetModelValue, MdvChipShape } from '@/index'

const sections = [
  { id: 'chip-appearance', label: '形状与外观' },
  { id: 'chip-colors', label: '浅深色' },
  { id: 'chip-selection', label: '选择与动效' },
  { id: 'chip-removal', label: '删除与焦点' },
  { id: 'chip-layout', label: '布局与 RTL' },
  { id: 'chip-native', label: '链接与表单' },
]

const variants = [
  { variant: 'assist', name: 'Assist · 操作', label: '加入日历' },
  { variant: 'filter', name: 'Filter · 筛选', label: '仅看公告' },
  { variant: 'input', name: 'Input · 内容', label: '联系人' },
  { variant: 'suggestion', name: 'Suggestion · 建议', label: '稍后回复' },
  { variant: 'static', name: 'Static · 展示', label: '已发布' },
] as const

const appearances = [
  { shape: 'square', appearance: 'default', name: '小圆角 · 默认' },
  { shape: 'round', appearance: 'default', name: '药丸形 · 默认' },
  { shape: 'square', appearance: 'tonal', name: '小圆角 · 填色' },
  { shape: 'round', appearance: 'tonal', name: '药丸形 · 填色' },
] as const

const filterStyles = [
  { name: '描边', appearance: 'default', elevated: false },
  { name: '填色', appearance: 'tonal', elevated: false },
  { name: '抬升', appearance: 'default', elevated: true },
  { name: '填色＋抬升', appearance: 'tonal', elevated: true },
] as const

const filterStates = [
  { label: '未选中', selected: false, disabled: false },
  { label: '已选中', selected: true, disabled: false },
  { label: '禁用', selected: false, disabled: true },
  { label: '禁用已选中', selected: true, disabled: true },
] as const

const modes = [
  { value: 'light', name: '浅色' },
  { value: 'dark', name: '深色' },
] as const
const themeColors = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
] as const
const customSeed = ref('#006c4c')
const customColor = computed<MdvChipColor | undefined>(() =>
  /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(customSeed.value)
    ? (customSeed.value as MdvChipColor)
    : undefined,
)
const palette = ref<MdvChipSetModelValue>(['secondary', 'seed'])

const shape = ref<MdvChipShape>('round')
const appearanceAction = ref('')
const iconSelected = ref(false)
const single = ref<MdvChipSetModelValue>('all')
const multiple = ref<MdvChipSetModelValue>(['recent'])
const typed = ref<MdvChipSetModelValue>(1)
const actionStatus = ref('')

const initialTasks = ['设计讨论', '组件验收', '发布准备']
const tasks = ref([...initialTasks])
const taskSet = useTemplateRef<InstanceType<typeof MdvChipSet>>('taskSet')
const removableFilter = ref(true)
const removeOnly = ref(true)
const selectableInput = ref(false)
const removalStatus = ref('')

const layoutWidth = ref(280)
const layoutStatus = ref('')
const groupDisabled = ref(false)
const fieldsetDisabled = ref(true)
const activations = ref(0)
const submissions = ref(0)

function removeTask(label: string) {
  tasks.value = tasks.value.filter((item) => item !== label)
  removalStatus.value = `已删除“${label}”`
}

function removeFilter() {
  removableFilter.value = false
  removalStatus.value = '已移除筛选'
}

function removeWholeChip() {
  removeOnly.value = false
  removalStatus.value = '已移除整颗标签'
}

function restoreItems() {
  tasks.value = [...initialTasks]
  removableFilter.value = true
  removeOnly.value = true
  selectableInput.value = false
  removalStatus.value = '已恢复标签'
}
</script>

<template>
  <div class="space-y-10">
    <nav aria-label="Chip 检查项目" class="flex flex-wrap gap-x-5 gap-y-3">
      <a
        v-for="section in sections"
        :key="section.id"
        :href="`#${section.id}`"
        class="text-mdv-label-large text-mdv-primary underline underline-offset-4"
      >
        {{ section.label }}
      </a>
    </nav>

    <section id="chip-appearance" aria-labelledby="chip-appearance-title" class="space-y-4">
      <h2 id="chip-appearance-title" class="text-mdv-title-large">形状与外观</h2>
      <div
        class="divide-y divide-mdv-outline-variant rounded-mdv-large border border-mdv-outline-variant"
      >
        <div
          class="hidden gap-3 rounded-t-mdv-large bg-mdv-surface-container-low px-4 py-3 text-mdv-label-medium text-mdv-on-surface-variant sm:grid sm:grid-cols-[6.5rem_repeat(4,minmax(0,1fr))]"
        >
          <span>用途</span>
          <span v-for="example in appearances" :key="example.name">{{ example.name }}</span>
        </div>
        <div
          v-for="row in variants"
          :key="row.variant"
          role="group"
          :aria-labelledby="`chip-role-${row.variant}`"
          class="grid grid-cols-2 items-center gap-x-3 gap-y-1 px-4 py-3 sm:grid-cols-[6.5rem_repeat(4,minmax(0,1fr))]"
        >
          <h3
            :id="`chip-role-${row.variant}`"
            class="col-span-2 text-mdv-label-large sm:col-span-1"
          >
            {{ row.name }}
          </h3>
          <div v-for="example in appearances" :key="example.name" class="min-w-0">
            <p class="text-mdv-label-small text-mdv-on-surface-variant sm:hidden">
              {{ example.name }}
            </p>
            <MdvChip
              :variant="row.variant"
              :shape="example.shape"
              :appearance="example.appearance"
              :label="row.label"
              :remove-label="row.variant === 'input' ? '删除联系人' : undefined"
              @click="appearanceAction = `${row.name} · ${example.name}`"
              @remove="appearanceAction = `已请求删除联系人 · ${example.name}`"
            />
          </div>
        </div>
      </div>
      <p role="status" class="min-h-5 text-mdv-body-small text-mdv-on-surface-variant">
        {{ appearanceAction }}
      </p>
      <MdvChipSet label="Assist 与 Suggestion 的药丸形抬升">
        <MdvChip shape="round" label="打开文件" elevated />
        <MdvChip shape="round" appearance="tonal" label="查看日程" elevated>
          <template #leading><MdvIcon :icon="calendarMonth" /></template>
        </MdvChip>
        <MdvChip variant="suggestion" shape="round" label="明天再试" elevated />
        <MdvChip
          variant="suggestion"
          shape="round"
          appearance="tonal"
          color="secondary"
          label="下次提醒"
          elevated
        />
        <MdvChip
          variant="suggestion"
          shape="round"
          appearance="tonal"
          label="禁用建议"
          elevated
          disabled
        />
      </MdvChipSet>
    </section>

    <section
      id="chip-colors"
      aria-labelledby="chip-colors-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="chip-colors-title" class="text-mdv-title-large">浅深色与自定义种子色</h2>
      <div class="flex flex-wrap items-end gap-x-4 gap-y-2">
        <label class="grid gap-2 text-mdv-label-large">
          Chip 局部种子色
          <input
            v-model="customSeed"
            class="playground-control w-40 font-mono"
            type="text"
            spellcheck="false"
            autocomplete="off"
            :aria-invalid="!customColor"
            aria-describedby="chip-color-hint"
          />
        </label>
        <p id="chip-color-hint" class="text-mdv-body-small text-mdv-on-surface-variant">
          {{
            customColor ? '支持 #RGB 和 #RRGGBB，两列筛选状态同步。' : '请输入 #RGB 或 #RRGGBB。'
          }}
        </p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="mode in modes"
          :key="mode.value"
          :data-mdv-theme="mode.value"
          class="min-w-0 space-y-4 rounded-mdv-large border border-mdv-outline-variant bg-mdv-surface p-4 text-mdv-on-surface"
        >
          <h3 class="text-mdv-title-medium">{{ mode.name }}</h3>
          <div class="flex flex-wrap gap-2">
            <MdvChip variant="static" shape="round" appearance="tonal" label="已发布" />
            <MdvChip
              variant="static"
              shape="round"
              appearance="tonal"
              color="secondary"
              label="128 条"
            />
            <MdvChip
              variant="static"
              shape="round"
              appearance="tonal"
              color="tertiary"
              label="待审核"
            />
          </div>
          <MdvChipSet v-model="palette" selection="multiple" :label="`${mode.name} · 填色筛选`">
            <MdvChip
              v-for="color in themeColors"
              :key="color"
              variant="filter"
              shape="round"
              appearance="tonal"
              :color="color"
              :value="color"
              :label="color"
            />
            <MdvChip
              variant="filter"
              shape="round"
              appearance="tonal"
              :color="customColor"
              value="seed"
              label="种子色"
              :disabled="!customColor"
            />
          </MdvChipSet>
        </div>
      </div>
    </section>

    <section
      id="chip-selection"
      aria-labelledby="chip-selection-title"
      class="space-y-5 border-t border-mdv-outline-variant pt-6"
    >
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="chip-selection-title" class="text-mdv-title-large">选择与动效</h2>
          <p class="mt-2 text-mdv-body-small text-mdv-on-surface-variant">
            快速切换筛选可检查回弹。开启系统的减少动态效果后，勾选应直接切换。
          </p>
        </div>
        <label class="grid gap-2 text-mdv-label-large">
          以下示例的形状
          <select v-model="shape" class="playground-control">
            <option value="round">药丸形</option>
            <option value="square">小圆角</option>
          </select>
        </label>
      </div>

      <div class="space-y-3">
        <h3 class="text-mdv-title-medium">固定状态对照</h3>
        <div class="grid gap-3 sm:grid-cols-2">
          <MdvChipSet
            v-for="style in filterStyles"
            :key="style.name"
            :label="style.name"
            class="rounded-mdv-medium border border-mdv-outline-variant px-3 py-2"
          >
            <MdvChip
              v-for="state in filterStates"
              :key="state.label"
              variant="filter"
              :shape="shape"
              :appearance="style.appearance"
              :elevated="style.elevated"
              :label="state.label"
              :selected="state.selected"
              :disabled="state.disabled"
            />
          </MdvChipSet>
        </div>
      </div>

      <div class="space-y-3">
        <h3 class="text-mdv-title-medium">切换勾选与图标</h3>
        <MdvChipSet aria-label="可独立切换的筛选">
          <MdvChip variant="filter" :shape="shape" label="无图标 · 描边" />
          <MdvChip variant="filter" :shape="shape" appearance="tonal" label="无图标 · 填色" />
          <MdvChip
            v-model:selected="iconSelected"
            variant="filter"
            :shape="shape"
            appearance="tonal"
            color="tertiary"
            label="带前置图标"
            elevated
          >
            <template #leading><MdvIcon :icon="image" /></template>
          </MdvChip>
          <MdvChip
            variant="filter"
            :shape="shape"
            label="排序方式"
            :selectable="false"
            @click="actionStatus = '已触发排序操作'"
          >
            <template #trailing><MdvIcon :icon="expandMore" /></template>
          </MdvChip>
        </MdvChipSet>
        <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
          {{ actionStatus }}
        </p>
      </div>

      <div class="space-y-3">
        <h3 class="text-mdv-title-medium">单选、多选与键盘混排</h3>
        <p class="text-mdv-body-small text-mdv-on-surface-variant">
          Tab 进入组，方向键跳过静态和禁用项。Home／End 跳到首尾，Space 切换筛选。
        </p>
        <MdvChipSet v-model="single" selection="single" label="单选 · 内容类型">
          <MdvChip variant="filter" :shape="shape" value="all" label="全部" />
          <MdvChip variant="static" :shape="shape" appearance="tonal" label="128 条" />
          <MdvChip variant="filter" :shape="shape" value="archive" label="归档" disabled />
          <MdvChip
            variant="filter"
            :shape="shape"
            appearance="tonal"
            value="article"
            label="文章"
          />
          <MdvChip variant="filter" :shape="shape" value="image" label="图片">
            <template #leading><MdvIcon :icon="image" /></template>
          </MdvChip>
        </MdvChipSet>
        <p class="text-mdv-body-small text-mdv-on-surface-variant">
          单选值 {{ JSON.stringify(single) }}
        </p>
        <MdvChipSet v-model="multiple" selection="multiple" label="多选 · 订阅条件">
          <MdvChip
            variant="filter"
            :shape="shape"
            appearance="tonal"
            value="announcement"
            label="公告"
          />
          <MdvChip variant="filter" :shape="shape" value="recent" label="最近一周" />
          <MdvChip
            variant="filter"
            :shape="shape"
            color="secondary"
            value="saved"
            label="已收藏"
            elevated
          />
        </MdvChipSet>
        <p class="text-mdv-body-small text-mdv-on-surface-variant">
          多选值 {{ JSON.stringify(multiple) }}
        </p>
        <MdvChipSet v-model="typed" selection="single" label="独立值 · 数字与字符串">
          <MdvChip variant="filter" :shape="shape" :value="1" label="数字 1" />
          <MdvChip variant="filter" :shape="shape" value="1" label="字符串 1" />
        </MdvChipSet>
        <p class="text-mdv-body-small text-mdv-on-surface-variant">
          当前值 {{ JSON.stringify(typed) }}
        </p>
      </div>
    </section>

    <section
      id="chip-removal"
      aria-labelledby="chip-removal-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="chip-removal-title" class="text-mdv-title-large">删除与焦点恢复</h2>
      <p class="text-mdv-body-small text-mdv-on-surface-variant">
        在任务组内，方向键可到达删除按钮。用关闭按钮、Delete 或 Backspace
        逐项删除，观察焦点移到相邻项，清空后回到组。
      </p>
      <MdvChipSet ref="taskSet" label="任务标签">
        <MdvChip
          v-for="task in tasks"
          :key="task"
          variant="input"
          :shape="shape"
          :appearance="task === initialTasks[0] ? 'default' : 'tonal'"
          :label="task"
          :remove-label="`删除${task}`"
          @click="removalStatus = `已打开“${task}”`"
          @remove="removeTask(task)"
        />
        <span v-if="!tasks.length" class="text-mdv-body-small text-mdv-on-surface-variant">
          任务标签已清空。
        </span>
      </MdvChipSet>

      <MdvChipSet label="头像、自定义删除图标与禁用">
        <MdvChip
          variant="input"
          :shape="shape"
          appearance="tonal"
          label="林同学"
          remove-label="删除联系人林同学"
          @click="removalStatus = '已打开联系人林同学'"
          @remove="removalStatus = '已请求删除联系人林同学'"
        >
          <template #avatar>
            <span class="grid size-full place-items-center bg-mdv-primary text-mdv-on-primary"
              >林</span
            >
          </template>
        </MdvChip>
        <MdvChip
          v-model:selected="selectableInput"
          variant="input"
          :shape="shape"
          appearance="tonal"
          color="tertiary"
          label="可选内容"
          remove-label="删除可选内容"
          selectable
          @remove="removalStatus = '已请求删除可选内容'"
        >
          <template #trailing><MdvIcon :icon="cancel" /></template>
        </MdvChip>
        <MdvChip
          variant="input"
          :shape="shape"
          appearance="tonal"
          label="禁用内容"
          remove-label="删除禁用内容"
          disabled
        />
      </MdvChipSet>

      <MdvChipSet label="可删除筛选与整颗删除">
        <MdvChip
          v-if="removableFilter"
          variant="filter"
          :shape="shape"
          appearance="tonal"
          label="可移除筛选"
          remove-label="删除可移除筛选"
          removable
          @remove="removeFilter"
        />
        <MdvChip
          v-if="removeOnly"
          variant="input"
          :shape="shape"
          appearance="tonal"
          label="整颗删除"
          remove-label="删除整颗标签"
          remove-only
          @remove="removeWholeChip"
        />
        <span
          v-if="!removableFilter && !removeOnly"
          class="text-mdv-body-small text-mdv-on-surface-variant"
        >
          操作项已清空。
        </span>
      </MdvChipSet>

      <div class="flex flex-wrap gap-3">
        <MdvButton variant="outlined" @click="restoreItems">恢复标签</MdvButton>
        <MdvButton variant="text" @click="taskSet?.focus()">聚焦任务组</MdvButton>
      </div>
      <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
        {{ removalStatus }}
      </p>
    </section>

    <section
      id="chip-layout"
      aria-labelledby="chip-layout-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="chip-layout-title" class="text-mdv-title-large">窄容器、长标签与 RTL</h2>
      <label class="grid w-full max-w-80 gap-2 text-mdv-label-large">
        容器宽度上限 {{ layoutWidth }}px
        <input v-model.number="layoutWidth" type="range" min="180" max="420" step="10" />
      </label>
      <div class="grid gap-4 lg:grid-cols-2">
        <div
          class="min-w-0 rounded-mdv-medium border border-mdv-outline-variant p-3"
          :style="{ maxWidth: `${layoutWidth}px` }"
        >
          <MdvChipSet label="换行与省略">
            <MdvChip :shape="shape" label="短标签" />
            <MdvChip
              variant="static"
              :shape="shape"
              appearance="tonal"
              label="这是用来检查省略的中文长标签，窄容器内仍要保持药丸形"
            />
            <MdvChip
              variant="input"
              :shape="shape"
              appearance="tonal"
              label="LongUnbrokenIdentifierForChipOverflowVerification"
              remove-label="删除英文长标签"
              @remove="layoutStatus = '已请求删除英文长标签'"
            />
            <MdvChip variant="filter" :shape="shape" appearance="tonal" label="仅看中文" />
          </MdvChipSet>
        </div>
        <div
          class="min-w-0 rounded-mdv-medium border border-mdv-outline-variant p-3"
          :style="{ maxWidth: `${layoutWidth}px` }"
        >
          <MdvChipSet label="单行滚动 · End 跳到最后一项" scrollable>
            <MdvChip
              v-for="index in 8"
              :key="index"
              variant="filter"
              :shape="shape"
              appearance="tonal"
              :label="`筛选 ${index}`"
              :disabled="index === 3"
            />
          </MdvChipSet>
        </div>
      </div>
      <MdvChipSet label="RTL · 方向键、勾选与尾部删除" dir="rtl">
        <MdvChip variant="filter" :shape="shape" appearance="tonal" label="الصور" lang="ar" />
        <MdvChip variant="static" :shape="shape" appearance="tonal" label="١٢٨ نتيجة" lang="ar" />
        <MdvChip
          variant="input"
          :shape="shape"
          appearance="tonal"
          label="جهة الاتصال"
          remove-label="إزالة جهة الاتصال"
          lang="ar"
          @remove="layoutStatus = '已请求删除 RTL 联系人'"
        />
      </MdvChipSet>
      <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
        {{ layoutStatus }}
      </p>
    </section>

    <section
      id="chip-native"
      aria-labelledby="chip-native-title"
      class="space-y-4 border-t border-mdv-outline-variant pt-6"
    >
      <h2 id="chip-native-title" class="text-mdv-title-large">链接、禁用与表单</h2>
      <MdvChipSet label="原生链接">
        <MdvChip :shape="shape" appearance="tonal" label="回到外观对照" href="#chip-appearance" />
        <MdvChip
          variant="suggestion"
          :shape="shape"
          appearance="tonal"
          label="禁用链接"
          href="#chip-appearance"
          disabled
        />
        <MdvChip :shape="shape" label="禁用操作" disabled />
      </MdvChipSet>
      <label class="flex min-h-12 items-center gap-2 text-mdv-label-large">
        <input v-model="groupDisabled" type="checkbox" />
        禁用下方 ChipSet
      </label>
      <MdvChipSet label="组级禁用 · 静态标签与交互混排" :disabled="groupDisabled">
        <MdvChip :shape="shape" appearance="tonal" label="运行操作" @click="activations++" />
        <MdvChip variant="static" :shape="shape" appearance="tonal" label="当前状态" />
        <MdvChip variant="filter" :shape="shape" appearance="tonal" label="筛选条件" />
        <MdvChip
          variant="input"
          :shape="shape"
          label="输入内容"
          remove-label="删除输入内容"
          @remove="activations++"
        />
      </MdvChipSet>
      <form class="space-y-3" @submit.prevent="submissions++">
        <label class="flex min-h-12 items-center gap-2 text-mdv-label-large">
          <input v-model="fieldsetDisabled" type="checkbox" />
          禁用下方原生字段组
        </label>
        <p class="text-mdv-body-small text-mdv-on-surface-variant">
          解除禁用后按 Tab，检查焦点是否进入字段组。
        </p>
        <fieldset :disabled="fieldsetDisabled" class="min-w-0 space-y-2">
          <legend class="text-mdv-label-large">按钮与删除动作</legend>
          <MdvChipSet aria-label="原生字段组内的操作">
            <MdvChip :shape="shape" appearance="tonal" label="计数加一" @click="activations++" />
            <MdvChip
              variant="input"
              :shape="shape"
              appearance="tonal"
              label="可删除内容"
              remove-label="删除表单内容"
              @click="activations++"
              @remove="activations++"
            />
          </MdvChipSet>
        </fieldset>
        <MdvButton variant="outlined" type="submit">提交表单</MdvButton>
        <p role="status" class="text-mdv-body-small text-mdv-on-surface-variant">
          操作 {{ activations }} 次，表单提交 {{ submissions }} 次。
        </p>
      </form>
    </section>
  </div>
</template>
