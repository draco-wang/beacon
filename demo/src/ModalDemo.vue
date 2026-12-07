<template>
  <DemoCard v-slot="{ params }" name="模态框" path="Modal.vue" :omit-params="['panelClass', 'bodyClass']">
    <button
      type="button"
      class="h-9 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
      @click="open = true"
    >
      打开 Modal
    </button>

    <Modal
      v-if="open"
      :show-close="params.showClose"
      @close="open = false"
    >
      <p class="text-xs leading-5 text-slate-600">
        这是一段用于演示模态框内容区的文本，可以查看标题、正文和底部按钮在面板内的排版与间距。
      </p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <button
            type="button"
            class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 hover:bg-slate-50"
            @click="open = false"
          >
            取消
          </button>
          <button
            type="button"
            class="h-9 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
            @click="open = false"
          >
            确定
          </button>
        </div>
      </template>
    </Modal>
  </DemoCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DemoCard from './DemoCard.vue'
import Modal from '@beacon/Modal.vue'

const open = ref(false)
</script>
