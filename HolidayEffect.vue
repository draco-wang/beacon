<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="holiday-effect"
      :class="{ 'holiday-effect--leaving': leaving }"
      :style="{ zIndex: String(zIndex) }"
      aria-hidden="true"
    >
      <canvas ref="canvasRef" class="holiday-effect__canvas" />
      <div class="holiday-effect__copy">
        <p class="holiday-effect__eyebrow">{{ copy.eyebrow }}</p>
        <h1 class="holiday-effect__title">{{ copy.title }}</h1>
        <p class="holiday-effect__subtitle">{{ copy.subtitle }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * 节日全屏烟花特效。
 *
 * 元旦和春节放假期间自动播放，统一显示「新年快乐」。
 * 默认播放 3 秒，期间不拦截页面操作。
 */
const props = withDefaults(
  defineProps<{
    /** 播放时长，单位毫秒 */
    duration?: number
    /** 是否启用元旦和春节的日期自动播放 */
    autoPlay?: boolean
    /** 忽略日期限制，用于演示或手动触发 */
    force?: boolean
    /** 全屏特效层级 */
    zIndex?: number
  }>(),
  {
    duration: 3000,
    autoPlay: true,
    force: false,
    zIndex: 1500,
  },
)

const emit = defineEmits<{
  start: []
  complete: []
}>()

interface Spark {
  angle: number
  speed: number
  gravity: number
  drag: number
  life: number
  radius: number
  hue: number
  brightness: number
  flicker: number
  white: boolean
}

interface Firework {
  start: number
  flight: number
  fromX: number
  fromY: number
  toX: number
  toY: number
  hue: number
  sparks: Spark[]
}

interface FireworkScene {
  fireworks: Firework[]
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const visible = ref(false)
const leaving = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let scene: FireworkScene | null = null
let width = 1
let height = 1
let dpr = 1
let playing = false
let mounted = false
let playGeneration = 0
let animationFrame = 0
let startedAt = 0
let endTimer = 0
let leaveTimer = 0
let midnightTimer = 0

const playbackDuration = computed(() => {
  const value = Number(props.duration)
  return Number.isFinite(value) ? Math.max(0, value) : 3000
})

const copy = {
  eyebrow: 'HAPPY NEW YEAR',
  title: '新年快乐',
  subtitle: '愿新岁胜旧年，所求皆如愿',
}

const lunarDateFormatter = new Intl.DateTimeFormat('en-u-ca-chinese', {
  month: 'numeric',
  day: 'numeric',
})

function lunarMonthDay(date: Date) {
  try {
    const parts = lunarDateFormatter.formatToParts(date)
    const month = parts.find((part) => part.type === 'month')?.value
    const day = parts.find((part) => part.type === 'day')?.value
    return {
      month,
      day: day ? Number(day) : undefined,
    }
  } catch {
    return null
  }
}

function addDays(date: Date, amount: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function isHolidayPeriod(date = new Date()) {
  const isNewYearHoliday = date.getMonth() === 0 && date.getDate() <= 4
  if (isNewYearHoliday) return true

  const lunar = lunarMonthDay(date)
  if (lunar?.month === '1' && lunar.day !== undefined && lunar.day >= 1 && lunar.day <= 8) {
    return true
  }

  const nextDay = lunarMonthDay(addDays(date, 1))
  return (
    lunar?.month === '12' &&
    (lunar.day === 29 || lunar.day === 30) &&
    nextDay?.month === '1' &&
    nextDay.day === 1
  )
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount
}

function easeOutCubic(value: number) {
  const t = 1 - clamp(value)
  return 1 - t * t * t
}

function createRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function makeSparks(random: () => number, hue: number, compact: boolean): Spark[] {
  const count = Math.round((compact ? 54 : 82) + random() * 24)
  const ringOffset = random() * Math.PI * 2

  return Array.from({ length: count }, (_, index) => {
    const evenAngle = (index / count) * Math.PI * 2 + ringOffset
    const angle = evenAngle + (random() - 0.5) * 0.18
    const white = random() > 0.82

    return {
      angle,
      speed: 150 + random() * 230,
      gravity: 68 + random() * 72,
      drag: 1.45 + random() * 0.75,
      life: 0.65 + random() * 0.48,
      radius: 0.8 + random() * 1.5,
      hue: white ? 42 : hue + (random() - 0.5) * 24,
      brightness: 54 + random() * 18,
      flicker: 0.72 + random() * 0.28,
      white,
    }
  })
}

function buildScene() {
  const random = createRandom(20261105)
  const compact = width < 640
  const schedules = compact
    ? [80, 260, 500, 760, 1040, 1320, 1580, 1840]
    : [50, 210, 390, 610, 820, 1050, 1270, 1510, 1740, 1960]
  const hues = [350, 2, 14, 38, 346, 42, 7, 352, 18, 0]

  scene = {
    fireworks: schedules.map((start, index) => {
      const hue = hues[index % hues.length]
      const targetX = width * (0.12 + random() * 0.76)
      const targetY = height * (0.18 + random() * 0.5)

      return {
        start,
        flight: 360 + random() * 180,
        fromX: width * (0.42 + random() * 0.16),
        fromY: height + 8,
        toX: targetX,
        toY: targetY,
        hue,
        sparks: makeSparks(random, hue, compact),
      }
    }),
  }
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return

  width = Math.max(1, window.innerWidth)
  height = Math.max(1, window.innerHeight)
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  ctx = canvas.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function drawLaunch(firework: Firework, elapsed: number) {
  if (!ctx) return

  const progress = clamp((elapsed - firework.start) / firework.flight)
  const eased = progress * progress
  const x = lerp(firework.fromX, firework.toX, eased)
  const y = lerp(firework.fromY, firework.toY, eased)

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'

  for (let index = 0; index < 8; index += 1) {
    const trailProgress = clamp(progress - index * 0.022)
    const trailEased = trailProgress * trailProgress
    const trailX = lerp(firework.fromX, firework.toX, trailEased)
    const trailY = lerp(firework.fromY, firework.toY, trailEased)
    ctx.globalAlpha = Math.pow(1 - index / 9, 1.8) * 0.62
    ctx.strokeStyle = `hsla(${firework.hue}, 100%, 76%, 1)`
    ctx.lineWidth = Math.max(0.7, 2.4 - index * 0.2)
    ctx.beginPath()
    ctx.moveTo(trailX, trailY)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  ctx.globalAlpha = 0.86
  ctx.fillStyle = `hsla(${firework.hue}, 100%, 90%, 1)`
  ctx.beginPath()
  ctx.arc(x, y, 1.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function sparkPosition(spark: Spark, x: number, y: number, ageSeconds: number) {
  const travel = (1 - Math.exp(-spark.drag * ageSeconds)) / spark.drag
  return {
    x: x + Math.cos(spark.angle) * spark.speed * travel,
    y:
      y +
      Math.sin(spark.angle) * spark.speed * travel +
      0.5 * spark.gravity * ageSeconds * ageSeconds,
  }
}

function drawBurst(firework: Firework, age: number) {
  if (!ctx) return

  const ageSeconds = age / 1000
  const fadeAtEdge = clamp((age - 1150) / 650)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'

  for (let ringIndex = 0; ringIndex < 2; ringIndex += 1) {
    const ringAge = age - ringIndex * 90
    if (ringAge < 0 || ringAge > 520) continue

    const progress = ringAge / 520
    const radius = 18 + easeOutCubic(progress) * (94 + ringIndex * 32)
    ctx.globalAlpha = (1 - progress) * (ringIndex === 0 ? 0.52 : 0.26)
    ctx.strokeStyle = `hsla(${firework.hue}, 88%, ${ringIndex === 0 ? 70 : 82}%, 1)`
    ctx.lineWidth = Math.max(0.7, 1.8 * (1 - progress))
    ctx.beginPath()
    ctx.arc(firework.toX, firework.toY, radius, 0, Math.PI * 2)
    ctx.stroke()
  }

  for (const spark of firework.sparks) {
    if (ageSeconds > spark.life) continue

    const fade = Math.pow(1 - ageSeconds / spark.life, 0.68) * (1 - fadeAtEdge)
    if (fade <= 0) continue

    const current = sparkPosition(spark, firework.toX, firework.toY, ageSeconds)
    const tailAge = Math.max(0, ageSeconds - 0.045)
    const tail = sparkPosition(spark, firework.toX, firework.toY, tailAge)
    const flicker = 0.72 + Math.sin(ageSeconds * 34 + spark.angle * 9) * spark.flicker * 0.2
    const lightness = spark.white ? 92 : spark.brightness + fade * 24
    const saturation = spark.white ? 55 : 100

    ctx.globalAlpha = fade
    ctx.strokeStyle = `hsla(${spark.hue}, ${saturation}%, ${lightness}%, ${fade})`
    ctx.lineWidth = Math.max(0.68, spark.radius * flicker * fade)
    ctx.beginPath()
    ctx.moveTo(tail.x, tail.y)
    ctx.lineTo(current.x, current.y)
    ctx.stroke()

    if (spark.white || fade > 0.5) {
      ctx.fillStyle = `hsla(${spark.hue}, ${saturation}%, ${Math.min(96, lightness + 12)}%, ${fade})`
      ctx.beginPath()
      ctx.arc(current.x, current.y, Math.max(0.6, spark.radius * flicker * fade), 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()
}

function drawFirework(firework: Firework, elapsed: number) {
  if (!ctx) return

  const explosionAt = firework.start + firework.flight
  if (elapsed < firework.start) return
  if (elapsed < explosionAt) {
    drawLaunch(firework, elapsed)
  } else {
    drawBurst(firework, elapsed - explosionAt)
  }
}

function render(now: number) {
  if (!ctx || !playing || !scene) return

  const elapsed = now - startedAt
  ctx.clearRect(0, 0, width, height)
  for (const firework of scene.fireworks) drawFirework(firework, elapsed)

  if (elapsed < playbackDuration.value && mounted) {
    animationFrame = window.requestAnimationFrame(render)
  }
}

function clearTimers() {
  window.clearTimeout(endTimer)
  window.clearTimeout(leaveTimer)
  endTimer = 0
  leaveTimer = 0
}

function cancelAnimation() {
  window.cancelAnimationFrame(animationFrame)
  animationFrame = 0
}

function finish() {
  if (!playing) return

  playing = false
  cancelAnimation()
  clearTimers()
  visible.value = false
  leaving.value = false
  emit('complete')
}

function stop() {
  playGeneration += 1
  playing = false
  cancelAnimation()
  clearTimers()
  visible.value = false
  leaving.value = false
}

async function play() {
  const generation = ++playGeneration
  playing = false
  cancelAnimation()
  clearTimers()
  visible.value = false
  leaving.value = false
  await nextTick()

  if (generation !== playGeneration || !mounted) return

  visible.value = true
  await nextTick()
  if (generation !== playGeneration || !mounted) return

  resizeCanvas()
  buildScene()
  startedAt = performance.now()
  playing = true
  emit('start')

  const duration = playbackDuration.value
  const fadeStart = Math.max(0, duration - 420)
  if (fadeStart > 0) leaveTimer = window.setTimeout(() => (leaving.value = true), fadeStart)
  endTimer = window.setTimeout(finish, duration)
  animationFrame = window.requestAnimationFrame(render)
}

function playIfHoliday() {
  if (!props.force && !isHolidayPeriod()) return false
  void play()
  return true
}

function handleResize() {
  if (!playing) return
  resizeCanvas()
  buildScene()
}

function clearMidnightTimer() {
  window.clearTimeout(midnightTimer)
  midnightTimer = 0
}

function scheduleMidnightCheck() {
  clearMidnightTimer()
  if (!props.autoPlay) return

  const now = new Date()
  const nextDay = new Date(now)
  nextDay.setHours(24, 0, 1, 0)
  midnightTimer = window.setTimeout(() => {
    if (props.autoPlay && (props.force || isHolidayPeriod())) void play()
    scheduleMidnightCheck()
  }, nextDay.getTime() - now.getTime())
}

watch(
  () => props.autoPlay,
  (enabled) => {
    if (!enabled) {
      clearMidnightTimer()
      return
    }

    if (props.force || isHolidayPeriod()) void play()
    scheduleMidnightCheck()
  },
)

onMounted(() => {
  mounted = true
  window.addEventListener('resize', handleResize)
  if (props.autoPlay && (props.force || isHolidayPeriod())) void play()
  scheduleMidnightCheck()
})

onBeforeUnmount(() => {
  mounted = false
  window.removeEventListener('resize', handleResize)
  clearMidnightTimer()
  stop()
  scene = null
  ctx = null
})

defineExpose({ play, playIfHoliday, stop, visible })
</script>

<style scoped>
.holiday-effect {
  position: fixed;
  inset: 0;
  isolation: isolate;
  overflow: hidden;
  pointer-events: none;
  background: #fff;
  color: #7b0d20;
  animation: holiday-veil-in 0.32s ease-out both;
}

.holiday-effect--leaving {
  animation: holiday-veil-out 0.42s ease-in forwards;
}

.holiday-effect__canvas {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  background: transparent;
}

.holiday-effect__copy {
  position: absolute;
  top: 13%;
  left: 50%;
  z-index: 2;
  width: min(92vw, 68rem);
  transform: translateX(-50%);
  text-align: center;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.94),
    0 0 18px rgba(255, 255, 255, 0.86),
    0 5px 24px rgba(92, 8, 25, 0.18);
}

.holiday-effect__eyebrow,
.holiday-effect__title,
.holiday-effect__subtitle {
  margin: 0;
  color: #7b0d20;
}

.holiday-effect__eyebrow {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(0.75rem, 2vw, 1.4rem);
  font-family: 'Avenir Next', 'Helvetica Neue', sans-serif;
  font-size: clamp(0.65rem, 1.2vw, 0.84rem);
  font-weight: 700;
  letter-spacing: clamp(0.26em, 0.7vw, 0.48em);
  animation: holiday-rise 0.8s 0.08s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.holiday-effect__eyebrow::before,
.holiday-effect__eyebrow::after {
  width: clamp(1.5rem, 5vw, 4rem);
  height: 1px;
  content: '';
  background: linear-gradient(90deg, transparent, #7b0d20);
}

.holiday-effect__eyebrow::after {
  transform: scaleX(-1);
}

.holiday-effect__title {
  margin-top: clamp(0.4rem, 1.1vh, 0.8rem);
  font-family: 'STSong', 'Songti SC', 'Noto Serif SC', 'PingFang SC', serif;
  font-size: clamp(3.2rem, 8.4vw, 7.4rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.1em;
  animation: holiday-title-in 1s 0.13s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.holiday-effect__subtitle {
  margin-top: clamp(0.8rem, 2.2vh, 1.35rem);
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: clamp(0.8rem, 1.35vw, 1rem);
  font-weight: 500;
  letter-spacing: clamp(0.12em, 0.35vw, 0.23em);
  animation: holiday-rise 0.9s 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.holiday-effect--leaving .holiday-effect__copy {
  animation: holiday-copy-out 0.4s ease-in both;
}

@keyframes holiday-veil-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes holiday-veil-out {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

@keyframes holiday-copy-out {
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(-8px) scale(0.985);
  }
}

@keyframes holiday-title-in {
  from {
    opacity: 0;
    filter: blur(10px);
    transform: translateY(22px) scale(0.96);
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: translateY(0) scale(1);
  }
}

@keyframes holiday-rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 640px) {
  .holiday-effect__copy {
    top: 10%;
  }

  .holiday-effect__eyebrow::before,
  .holiday-effect__eyebrow::after {
    width: 1.25rem;
  }
}

@media (max-height: 560px) and (orientation: landscape) {
  .holiday-effect__copy {
    top: 7%;
  }

  .holiday-effect__title {
    font-size: clamp(2.4rem, 8vh, 4.5rem);
  }

  .holiday-effect__subtitle {
    margin-top: 0.45rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .holiday-effect__eyebrow,
  .holiday-effect__title,
  .holiday-effect__subtitle {
    animation-duration: 0.01ms;
    animation-delay: 0ms;
    animation-iteration-count: 1;
  }
}
</style>
