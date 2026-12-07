<template>
  <DemoCard
    v-slot="{ params }"
    name="响应式布局"
    path="ResponsiveLayout.vue"
    :omit-params="['showNavigation']"
  >
    <div class="h-[520px] overflow-hidden border border-slate-200 [transform:translateZ(0)]">
      <ResponsiveLayout
        :desktop-mobile-threshold="params.desktopMobileThreshold"
        :show-subpage-nav="params.showSubpageNav"
        :subpage-title="params.subpageTitle"
        :subpage-back-text="params.subpageBackText"
        :content-scroll="params.contentScroll"
        :sidebar-padding-x="params.sidebarPaddingX"
        :sidebar-footer-padding-y="params.sidebarFooterPaddingY"
      >
        <div class="flex h-full flex-col bg-slate-50 p-5">
          <div class="rounded-xl bg-white p-5">
            <p class="text-sm font-semibold text-slate-800">页面内容</p>
            <p class="mt-2 text-xs text-slate-500">
              调节“桌面手机阈值”可切换当前预览的布局模式。
            </p>
          </div>
        </div>

        <template #mobile-tab-bar>
          <button
            v-for="item in mobileItems"
            :key="item"
            type="button"
            class="flex flex-1 flex-col items-center justify-center border-0 bg-transparent py-3 text-sm font-medium text-[#aaa]"
          >
            {{ item }}
          </button>
        </template>

        <template #desktop-sidebar>
          <div class="flex flex-col gap-1 p-3">
            <button
              v-for="item in sidebarItems"
              :key="item"
              type="button"
              class="rounded-lg border-0 bg-transparent px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-100"
            >
              {{ item }}
            </button>
          </div>
        </template>

        <template #desktop-sidebar-footer>
          <div class="mx-3 rounded-lg bg-white p-3 text-xs text-slate-500 shadow-sm">
            底部操作区
          </div>
        </template>
      </ResponsiveLayout>
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import ResponsiveLayout from '@beacon/ResponsiveLayout.vue'

const sidebarItems = ['概览', '车辆', '账单']
const mobileItems = ['首页', '车辆', '我的']
</script>
