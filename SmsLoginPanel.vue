<template>
  <div class="sms-login-panel">
    <div class="sms-login-main">
      <h2 class="sms-login-title">{{ props.title }}</h2>
      <div v-if="props.referralCode" class="sms-login-referral">
        好友邀请你加入
      </div>
      <form class="sms-login-form" @submit.prevent="handleLogin">
        <label class="sms-login-field">
          <span class="sms-login-field-label">手机号</span>
          <input
            class="sms-login-input"
            :value="phone"
            type="tel"
            inputmode="numeric"
            name="username"
            maxlength="11"
            autocomplete="tel"
            placeholder="请输入手机号"
            :disabled="countdown > 0"
            @input="handlePhoneInput"
          />
        </label>

        <div class="sms-login-field">
          <span class="sms-login-field-label">验证码</span>
          <div class="sms-login-code-row">
            <input
              id="sms-login-code"
              class="sms-login-input sms-login-code-input"
              :value="code"
              type="text"
              inputmode="numeric"
              pattern="[0-9]*"
              name="code"
              maxlength="6"
              autocomplete="one-time-code"
              placeholder="请输入 6 位验证码"
              :disabled="loading"
              @input="handleCodeInput"
              @keydown="handleCodeKeydown"
            />
            <label
              for="sms-login-code"
              class="sms-login-send-code"
              :class="{ 'sms-login-send-code-disabled': sending || countdown > 0 || !validPhone }"
              :aria-disabled="sending || countdown > 0 || !validPhone"
              @click="handleSendCode"
            >
              {{ countdown > 0 ? `${countdown}s` : sending ? '发送中…' : '发送验证码' }}
            </label>
          </div>
        </div>

        <button
          type="submit"
          class="sms-login-submit"
          :disabled="loading"
        >
          {{ loading ? '登录中…' : '登录' }}
        </button>

        <p class="sms-login-agreement">
          {{ props.agreementPrefix }}
          <a :href="props.agreementHref">{{ props.agreementText }}</a>
        </p>
      </form>
    </div>
    <div v-if="$slots.footer" class="sms-login-footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

type NoticeVariant = 'success' | 'error' | 'warning' | 'info'

const props = withDefaults(
  defineProps<{
    title?: string
    referralCode?: string
    requestCode: (phone: string) => Promise<string | void>
    submitLogin: (phone: string, code: string, referralCode?: string) => Promise<void>
    agreementPrefix?: string
    agreementText?: string
    agreementHref?: string
  }>(),
  {
    title: '验证码登录',
    referralCode: '',
    agreementPrefix: '注册登录即代表已阅读并同意',
    agreementText: '《用户服务协议》',
    agreementHref: '/agreement',
  },
)

const emit = defineEmits<{
  (e: 'notice', variant: NoticeVariant, message: string): void
}>()

const phone = ref('')
const code = ref('')
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)

let timer = 0

const validPhone = computed(() => /^\d{11}$/.test(phone.value))
const validCode = computed(() => /^\d{6}$/.test(code.value))

function handlePhoneInput(event: Event) {
  if (countdown.value > 0) return
  phone.value = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 11)
}

function handleCodeInput(event: Event) {
  code.value = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6)
}

function handleCodeKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault()
    void handleLogin()
  }
}

function clearCountdown() {
  if (timer) {
    window.clearInterval(timer)
    timer = 0
  }
}

function startCountdown() {
  countdown.value = 60
  clearCountdown()
  timer = window.setInterval(() => {
    if (countdown.value <= 0) {
      clearCountdown()
      return
    }
    countdown.value -= 1
  }, 1000)
}

function resetForm() {
  phone.value = ''
  code.value = ''
  countdown.value = 0
  clearCountdown()
}

async function handleSendCode() {
  if (sending.value || countdown.value > 0) return
  if (!validPhone.value) {
    emit('notice', 'warning', '请输入 11 位手机号')
    return
  }

  sending.value = true
  try {
    const message = await props.requestCode(phone.value)
    code.value = ''
    startCountdown()
    emit('notice', 'success', message || '验证码已发送')
  } catch (error) {
    emit('notice', 'error', (error as Error).message || '发送失败')
  } finally {
    sending.value = false
  }
}

async function handleLogin() {
  if (loading.value) return
  if (!validPhone.value) {
    emit('notice', 'warning', '请输入 11 位手机号')
    return
  }
  if (!validCode.value) {
    emit('notice', 'warning', '请输入 6 位验证码')
    return
  }

  loading.value = true
  try {
    await props.submitLogin(phone.value, code.value, props.referralCode || undefined)
    resetForm()
  } catch (error) {
    const message = (error as Error).message || '登录异常，请稍后重试'
    if (String(message).includes('验证码')) {
      code.value = ''
      emit('notice', 'error', '验证码错误')
    } else {
      emit('notice', 'error', message)
    }
  } finally {
    loading.value = false
  }
}

onBeforeUnmount(clearCountdown)
</script>

<style scoped>
.sms-login-panel {
  display: flex;
  height: 100%;
  width: 100%;
  max-width: 350px;
  flex-direction: column;
  --ws-color-surface: #f3f4f6;
  --ws-color-text: #222;
}

.sms-login-main {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  justify-content: center;
}

.sms-login-footer {
  flex-shrink: 0;
  padding-top: 16px;
}

.sms-login-title {
  margin: 0;
  color: #222;
  font-size: clamp(24px, 2.2vw, 32px);
  font-weight: 700;
  letter-spacing: 0.02em;
}

.sms-login-referral {
  display: inline-flex;
  align-items: center;
  margin-top: 16px;
  border-radius: 999px;
  background: #fff5d6;
  padding: 6px 12px;
  color: #7a5a10;
  font-size: 12px;
  font-weight: 600;
}

.sms-login-form {
  display: grid;
  gap: 20px;
  margin-top: 32px;
}

.sms-login-field {
  display: grid;
  gap: 8px;
}

.sms-login-field-label {
  color: #52525b;
  font-size: 13px;
  font-weight: 600;
}

.sms-login-input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 48px;
  min-height: 48px;
  appearance: none;
  border: 0;
  border-radius: 12px;
  background: #f3f4f6;
  padding: 0 16px;
  color: #222;
  font-size: 15px;
  line-height: normal;
  outline: none;
  transition: box-shadow 0.15s ease;
}

.sms-login-input::placeholder {
  color: #a1a1aa;
}

.sms-login-input:focus {
  box-shadow: 0 0 0 2px #f6c453;
}

.sms-login-input:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.sms-login-code-row {
  position: relative;
  min-width: 0;
}

.sms-login-code-input {
  padding-right: 108px;
  letter-spacing: 0.24em;
}

.sms-login-code-input::placeholder {
  letter-spacing: normal;
}

.sms-login-send-code {
  position: absolute;
  top: 50%;
  right: 14px;
  transform: translateY(-50%);
  color: #8a6a1f;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}

.sms-login-send-code:hover {
  color: #17130b;
}

.sms-login-send-code-disabled {
  color: #a1a1aa;
  cursor: not-allowed;
  pointer-events: none;
}

.sms-login-submit {
  width: 100%;
  height: 48px;
  margin-top: 4px;
  border: 0;
  border-radius: 12px;
  background: #222;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.sms-login-submit:hover {
  background: #000;
}

.sms-login-submit:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.sms-login-agreement {
  margin: 0;
  color: #71717a;
  font-size: 12px;
  line-height: 1.67;
  text-align: center;
}

.sms-login-agreement a {
  color: #222;
  font-weight: 600;
  text-decoration: none;
}

.sms-login-agreement a:hover {
  color: #52525b;
}

.sms-login-panel input:-webkit-autofill,
.sms-login-panel input:-webkit-autofill:hover,
.sms-login-panel input:-webkit-autofill:focus,
.sms-login-panel input:-webkit-autofill:active,
.sms-login-panel input:autofill {
  -webkit-text-fill-color: #222;
  -webkit-box-shadow: 0 0 0 1000px #f3f4f6 inset;
  box-shadow: 0 0 0 1000px #f3f4f6 inset;
  caret-color: #222;
  transition: background-color 999999s ease-in-out 0s;
}

.sms-login-panel input:-webkit-autofill:focus,
.sms-login-panel input:autofill:focus {
  box-shadow:
    0 0 0 1000px #f3f4f6 inset,
    0 0 0 2px #f6c453;
}

@media (max-width: 650px) {
  .sms-login-title {
    font-size: 20px;
  }

  .sms-login-form {
    gap: 14px;
    margin-top: 20px;
  }

  .sms-login-agreement {
    font-size: 11px;
    line-height: 1.4;
  }
}

@media (max-height: 720px) {
  .sms-login-form {
    gap: 14px;
    margin-top: 20px;
  }
}
</style>
