<script setup lang="ts">
import { MdvAvatar, MdvAvatarButton, MdvBadge } from '@/index'

const sampleImage = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="84" height="56" viewBox="0 0 84 56"><path fill="#d5e4f7" d="M0 0h84v56H0z"/><circle cx="42" cy="23" r="11" fill="#8c5a48"/><path fill="#4a6284" d="M23 56a19 19 0 0 1 38 0z"/><path fill="#3b2c2d" d="M31 23v-5a11 11 0 0 1 22 0v5c-5 0-9-3-12-7-2 4-5 6-10 7z"/></svg>',
)}`
</script>

<template>
  <div class="space-y-6">
    <section class="space-y-3" aria-labelledby="avatar-shapes">
      <h2 id="avatar-shapes" class="text-mdv-title-large">形状与尺寸</h2>
      <div class="flex flex-wrap items-end gap-5">
        <div class="grid justify-items-center gap-2">
          <MdvAvatar :src="sampleImage" size="s" />
          <span class="text-mdv-body-small">圆形 · 32px</span>
        </div>
        <div class="grid justify-items-center gap-2">
          <MdvAvatar :src="sampleImage" shape="rounded" />
          <span class="text-mdv-body-small">小圆角 · 40px</span>
        </div>
        <div class="grid justify-items-center gap-2">
          <MdvAvatar :src="sampleImage" shape="square" size="l" />
          <span class="text-mdv-body-small">方形 · 56px</span>
        </div>
        <div class="grid justify-items-center gap-2">
          <MdvAvatar :src="sampleImage" :radius="14" :size="48" />
          <span class="text-mdv-body-small">自定义圆角 · 48px</span>
        </div>
      </div>
    </section>

    <section class="space-y-3" aria-labelledby="avatar-composition">
      <h2 id="avatar-composition" class="text-mdv-title-large">徽标与窄布局</h2>
      <div class="flex w-36 items-center gap-3">
        <MdvBadge aria-label="在线"><MdvAvatar :src="sampleImage" :size="28" /></MdvBadge>
        <span class="truncate text-mdv-body-medium">周子安 · 产品设计</span>
      </div>
    </section>

    <section class="space-y-3" aria-labelledby="avatar-button">
      <h2 id="avatar-button" class="text-mdv-title-large">头像按钮</h2>
      <p class="text-mdv-body-medium">
        头像是装饰内容，按钮名称通过 aria-label 提供。按钮保留至少 48px 的触控区域。
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <MdvAvatarButton :src="sampleImage" size="s" aria-label="打开林晓的账户菜单" />
        <MdvAvatarButton
          :src="sampleImage"
          shape="rounded"
          aria-label="打开林晓的个人资料"
          aria-haspopup="menu"
        />
        <MdvAvatarButton :src="sampleImage" shape="square" size="l" aria-label="打开林晓的团队" />
        <MdvAvatarButton :src="sampleImage" disabled aria-label="不可用的账户" />
      </div>
    </section>
  </div>
</template>
