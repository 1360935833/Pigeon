<template>
  <div class="relative w-full h-full overflow-hidden rounded-lg" :class="containerClass">
    <canvas
      ref="canvasRef"
      class="absolute inset-0 w-full h-full"
    ></canvas>

    <!-- Title bar - compact -->
    <div class="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-vintage-navy/80 to-transparent pb-6 pt-2 px-3">
      <h3 class="text-xs font-handwriting text-vintage-gold/70 truncate text-center">{{ title }}</h3>
    </div>

    <!-- Countdown - compact strip at top -->
    <div class="absolute top-7 left-0 right-0 z-10 flex justify-center px-4">
      <div class="inline-flex items-center gap-1.5 bg-vintage-navy/60 backdrop-blur-sm rounded-full px-3 py-1.5 border border-vintage-gold/15">
        <!-- Years -->
        <template v-if="timeRemaining.years > 0">
          <span class="countdown-digit">{{ timeRemaining.years }}</span>
          <span class="text-[10px] text-vintage-cream/40">年</span>
        </template>
        <!-- Months -->
        <template v-if="timeRemaining.months > 0">
          <span class="countdown-digit">{{ timeRemaining.months }}</span>
          <span class="text-[10px] text-vintage-cream/40">月</span>
        </template>
        <!-- Days -->
        <template v-if="timeRemaining.days > 0">
          <span class="countdown-digit">{{ timeRemaining.days }}</span>
          <span class="text-[10px] text-vintage-cream/40">天</span>
        </template>
        <!-- Separator -->
        <span class="text-vintage-gold/30 mx-0.5">·</span>
        <!-- Hours -->
        <span class="countdown-digit-sm">{{ pad(timeRemaining.hours) }}</span>
        <span class="text-[10px] text-vintage-cream/30">:</span>
        <!-- Minutes -->
        <span class="countdown-digit-sm">{{ pad(timeRemaining.minutes) }}</span>
        <span class="text-[10px] text-vintage-cream/30">:</span>
        <!-- Seconds -->
        <span class="countdown-digit-sm">{{ pad(timeRemaining.seconds) }}</span>
      </div>
    </div>

    <!-- Pigeon progress info -->
    <div class="absolute bottom-4 left-4 right-4 z-10">
      <div class="bg-vintage-navy/70 backdrop-blur-sm rounded-lg px-3 py-2 border border-vintage-gold/20">
        <div class="flex items-center justify-between text-[10px] text-vintage-cream/50 mb-1.5">
          <span>🕊️ 岁月长河</span>
          <span>{{ Math.round(progress) }}%</span>
        </div>
        <div class="w-full h-1 bg-vintage-dark/50 rounded-full overflow-hidden">
          <div
            class="h-full bg-gradient-to-r from-vintage-gold/40 via-vintage-gold to-vintage-gold/60 rounded-full transition-all duration-1000"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = withDefaults(defineProps<{
  title?: string
  containerClass?: string
  scheduledDate?: string
  createdAt?: string
}>(), {
  title: '🕊️ 信鸽飞行中',
  containerClass: '',
  scheduledDate: '',
  createdAt: ''
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
const progress = ref(0)
const now = ref(Date.now())
const emit = defineEmits<{
  arrived: []
}>()

let animationId: number
let time = 0
let timerInterval: ReturnType<typeof setInterval>

// Pigeon position
let pigeonX = 0
let pigeonY = 0
let wingAngle = 0

// --- Countdown logic ---

const arrivalDate = computed(() => new Date(props.scheduledDate).getTime())
const createdDate = computed(() => new Date(props.createdAt).getTime())

const totalDuration = computed(() => Math.max(arrivalDate.value - createdDate.value, 1))

const timeRemaining = computed(() => {
  const diff = Math.max(arrivalDate.value - now.value, 0)
  return breakdownDiff(diff)
})

function breakdownDiff(ms: number) {
  const totalSeconds = Math.floor(ms / 1000)

  const years = Math.floor(totalSeconds / (365.25 * 24 * 3600))
  let remaining = totalSeconds - years * 365.25 * 24 * 3600

  const months = Math.floor(remaining / (30.44 * 24 * 3600))
  remaining -= months * 30.44 * 24 * 3600

  const days = Math.floor(remaining / (24 * 3600))
  remaining -= days * 24 * 3600

  const hours = Math.floor(remaining / 3600)
  remaining -= hours * 3600

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60

  return { years, months, days, hours, minutes, seconds }
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

// --- Canvas drawing ---

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')!

  // Update timer every second
  timerInterval = setInterval(() => {
    now.value = Date.now()
  }, 1000)

  function resize() {
    if (!canvas) return
    const parent = canvas.parentElement
    if (parent) {
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
    }
  }

  resize()
  window.addEventListener('resize', resize)

  // River particles
  const particles: Array<{
    x: number
    y: number
    size: number
    speed: number
    opacity: number
    year: string
  }> = []

  const years = ['1990', '1995', '2000', '2005', '2010', '2015', '2020', '2024', '2025', '2026']
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: canvas ? Math.random() * canvas.width : 500,
      y: canvas ? canvas.height * (0.45 + Math.random() * 0.35) : 300,
      size: Math.random() * 12 + 8,
      speed: 0.2 + Math.random() * 0.4,
      opacity: Math.random() * 0.25 + 0.08,
      year: years[Math.floor(Math.random() * years.length)]
    })
  }

  // Stars
  const stars: Array<{ x: number; y: number; size: number; twinkleSpeed: number }> = []
  for (let i = 0; i < 60; i++) {
    stars.push({
      x: Math.random() * (canvas?.width || 800),
      y: Math.random() * (canvas?.height || 500) * 0.55,
      size: Math.random() * 1.5 + 0.5,
      twinkleSpeed: 0.02 + Math.random() * 0.03
    })
  }

  let hasArrived = false

  function draw() {
    if (!canvas) return
    time += 0.005

    // Real progress based on actual time
    const elapsed = now.value - createdDate.value
    const rawProgress = Math.min(elapsed / totalDuration.value, 1)
    const eased = rawProgress < 0.5
      ? 2 * rawProgress * rawProgress
      : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2
    progress.value = eased * 100

    // Night sky
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#0a0520')
    gradient.addColorStop(0.25, '#1a0a2e')
    gradient.addColorStop(0.5, '#1a1a4e')
    gradient.addColorStop(0.7, '#1a2a5e')
    gradient.addColorStop(1, '#0a0a2e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Stars
    stars.forEach(star => {
      const twinkle = Math.sin(time * 10 + star.x * 0.1) * 0.3 + 0.7
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.8})`
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    })

    // Moon
    const moonX = canvas.width * 0.85
    const moonY = canvas.height * 0.12
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 60)
    moonGlow.addColorStop(0, 'rgba(255, 250, 230, 0.5)')
    moonGlow.addColorStop(0.3, 'rgba(255, 250, 230, 0.15)')
    moonGlow.addColorStop(1, 'rgba(255, 250, 230, 0)')
    ctx.fillStyle = moonGlow
    ctx.beginPath()
    ctx.arc(moonX, moonY, 60, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 250, 230, 0.85)'
    ctx.beginPath()
    ctx.arc(moonX, moonY, 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0a0520'
    ctx.beginPath()
    ctx.arc(moonX + 6, moonY - 4, 16, 0, Math.PI * 2)
    ctx.fill()

    // River
    const riverY = canvas.height * 0.5
    const riverHeight = canvas.height * 0.4

    const riverGradient = ctx.createLinearGradient(0, riverY - riverHeight / 2, 0, riverY + riverHeight / 2)
    riverGradient.addColorStop(0, 'rgba(26, 26, 78, 0)')
    riverGradient.addColorStop(0.3, 'rgba(30, 60, 120, 0.15)')
    riverGradient.addColorStop(0.5, 'rgba(50, 100, 180, 0.2)')
    riverGradient.addColorStop(0.7, 'rgba(30, 60, 120, 0.15)')
    riverGradient.addColorStop(1, 'rgba(26, 26, 78, 0)')
    ctx.fillStyle = riverGradient
    ctx.fillRect(0, riverY - riverHeight / 2, canvas.width, riverHeight)

    // River flow lines
    ctx.strokeStyle = 'rgba(100, 150, 220, 0.06)'
    ctx.lineWidth = 1
    for (let i = 0; i < 15; i++) {
      const y = riverY - riverHeight / 2 + (i / 15) * riverHeight
      ctx.beginPath()
      for (let x = 0; x < canvas.width; x += 5) {
        const wave = Math.sin((x + time * 150) * 0.005 + i) * 2.5
        ctx.lineTo(x, y + wave)
      }
      ctx.stroke()
    }

    // Light reflections
    for (let i = 0; i < 3; i++) {
      const x = (time * 80 + i * 250) % (canvas.width + 200) - 100
      const y = riverY + Math.sin(time * 2 + i) * 25
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 15)
      glow.addColorStop(0, 'rgba(201, 168, 76, 0.08)')
      glow.addColorStop(1, 'rgba(201, 168, 76, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(x - 15, y - 15, 30, 30)
    }

    // Floating years
    particles.forEach(p => {
      p.x -= p.speed
      if (p.x < -50) {
        p.x = canvas.width + 50
        p.y = canvas.height * (0.45 + Math.random() * 0.3)
      }
      ctx.font = `${p.size}px "ZCOOL XiaoWei", serif`
      ctx.fillStyle = `rgba(201, 168, 76, ${p.opacity})`
      ctx.textAlign = 'center'
      ctx.fillText(p.year, p.x, p.y)
    })

    // Draw pigeon
    const pigeonStartX = canvas.width * 0.1
    const pigeonEndX = canvas.width * 0.85
    pigeonX = pigeonStartX + (pigeonEndX - pigeonStartX) * eased
    pigeonY = riverY - 20 + Math.sin(time * 2) * 8 - Math.sin(eased * Math.PI) * 15

    wingAngle = Math.sin(time * 8) * 0.3

    ctx.save()
    ctx.translate(pigeonX, pigeonY)

    // Body
    ctx.fillStyle = '#E8D5B7'
    ctx.strokeStyle = '#8B6914'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Left wing
    ctx.fillStyle = '#D4C4A8'
    ctx.save()
    ctx.translate(-4, -2)
    ctx.rotate(-0.2 + wingAngle)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(-18, -16, -26, -8)
    ctx.quadraticCurveTo(-16, -4, 0, 0)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    // Right wing
    ctx.save()
    ctx.translate(4, -2)
    ctx.rotate(0.2 - wingAngle)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(18, -16, 26, -8)
    ctx.quadraticCurveTo(16, -4, 0, 0)
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    // Head
    ctx.fillStyle = '#E8D5B7'
    ctx.beginPath()
    ctx.arc(12, -5, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Eye
    ctx.fillStyle = '#2C1810'
    ctx.beginPath()
    ctx.arc(14, -6, 1.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.arc(14.3, -6.3, 0.4, 0, Math.PI * 2)
    ctx.fill()

    // Beak
    ctx.fillStyle = '#C9A84C'
    ctx.beginPath()
    ctx.moveTo(17, -5)
    ctx.lineTo(22, -4.5)
    ctx.lineTo(17, -4)
    ctx.fill()

    // Tail
    ctx.fillStyle = '#D4C4A8'
    ctx.beginPath()
    ctx.moveTo(-14, 0)
    ctx.quadraticCurveTo(-22, -6, -26, -4)
    ctx.quadraticCurveTo(-22, 0, -14, 1)
    ctx.fill()
    ctx.stroke()

    ctx.restore()

    // Trail sparkles
    for (let i = 0; i < 3; i++) {
      const trailX = pigeonX - 20 - i * 12
      const trailY = pigeonY + Math.sin(time * 3 + i * 2) * 3
      const alpha = 0.15 - i * 0.04
      ctx.fillStyle = `rgba(201, 168, 76, ${alpha})`
      ctx.beginPath()
      ctx.arc(trailX, trailY, 2 - i * 0.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Arrival burst
    if (rawProgress >= 1 && !hasArrived) {
      hasArrived = true
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2
        const burstX = pigeonX + Math.cos(angle) * 30
        const burstY = pigeonY + Math.sin(angle) * 30
        ctx.fillStyle = 'rgba(201, 168, 76, 0.6)'
        ctx.beginPath()
        ctx.arc(burstX, burstY, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      emit('arrived')
    }

    animationId = requestAnimationFrame(draw)
  }

  draw()

  onUnmounted(() => {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', resize)
    if (timerInterval) clearInterval(timerInterval)
  })
})
</script>

<style scoped>
/* --- Compact Countdown Styles --- */
.countdown-digit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  padding: 1px 4px;
  background: linear-gradient(135deg, #1a1a3e, #2a1a4e);
  border: 1px solid rgba(201, 168, 76, 0.25);
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: bold;
  color: #C9A84C;
  font-family: 'Courier New', monospace;
  line-height: 1.4;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(201, 168, 76, 0.08);
}

.countdown-digit-sm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  padding: 1px 3px;
  background: linear-gradient(135deg, #1a1a3e, #2a1a4e);
  border: 1px solid rgba(201, 168, 76, 0.2);
  border-radius: 3px;
  font-size: 0.75rem;
  font-weight: bold;
  color: #C9A84C;
  font-family: 'Courier New', monospace;
  line-height: 1.3;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(201, 168, 76, 0.08);
}
</style>