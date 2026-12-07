<template>
  <DemoCard v-slot="{ params }" name="短信登录面板" path="SmsLoginPanel.vue">
    <div class="mx-auto w-full max-w-[350px] rounded-xl bg-white p-6">
      <SmsLoginPanel
        :title="String(params.title ?? '验证码登录')"
        :referral-code="String(params.referralCode ?? '')"
        :request-code="requestCode"
        :submit-login="submitLogin"
        @notice="showNotice"
      />
      <p v-if="notice" class="mt-4 text-center text-xs text-slate-500">{{ notice }}</p>
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DemoCard from './DemoCard.vue'
import SmsLoginPanel from '@beacon/SmsLoginPanel.vue'

const notice = ref('')

async function requestCode() {
  return '验证码已发送'
}

async function submitLogin() {
  notice.value = '登录成功'
}

function showNotice(variant: string, message: string) {
  notice.value = `${variant}: ${message}`
}
</script>
