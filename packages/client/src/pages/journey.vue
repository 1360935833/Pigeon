<template>
  <div class="min-h-screen bg-vintage-navy">
    <header class="border-b border-vintage-gold/10 bg-vintage-navy/80 backdrop-blur-sm sticky top-0 z-50">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link :to="letterId ? `/letter/${letterId}` : '/dashboard'" class="text-vintage-cream/50 hover:text-vintage-cream/70 flex items-center gap-2 text-sm transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          返回
        </router-link>
        <span class="text-vintage-gold font-handwriting text-lg">🕊️ 信鸽旅程</span>
        <div class="w-16"></div>
      </div>
    </header>

    <div v-if="loading" class="flex items-center justify-center min-h-[60vh]">
      <p class="text-vintage-cream/30">加载中...</p>
    </div>

    <div v-else-if="!journey" class="flex items-center justify-center min-h-[60vh]">
      <p class="text-vintage-cream/30">旅程不存在</p>
    </div>

    <div v-else class="max-w-4xl mx-auto px-4 py-8">
      <!-- Journey card -->
      <div class="border border-vintage-gold/10 rounded-lg p-6 bg-vintage-dark/20 mb-8">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-xl font-handwriting text-vintage-gold">{{ journey.letter?.title }}</h2>
            <p class="text-sm text-vintage-cream/50 mt-1">
              {{ journey.letter?.sender?.name }} → {{ journey.letter?.receiver?.name || journey.letter?.receiver?.email || '未知' }}
            </p>
          </div>
          <span :class="statusClass" class="px-3 py-1 rounded-full text-sm">
            {{ journey.status === 'FLYING' ? '🕊️ 飞行中' : '✅ 已抵达' }}
          </span>
        </div>

        <!-- Journey info -->
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p class="text-vintage-cream/40">出发时间</p>
            <p class="text-vintage-cream/70">{{ formatDate(journey.departureDate) }}</p>
          </div>
          <div>
            <p class="text-vintage-cream/40">预计到达</p>
            <p class="text-vintage-cream/70">{{ formatDate(journey.letter?.scheduledDate) }}</p>
          </div>
          <div v-if="journey.arrivalDate">
            <p class="text-vintage-cream/40">实际到达</p>
            <p class="text-vintage-cream/70">{{ formatDate(journey.arrivalDate) }}</p>
          </div>
        </div>

        <!-- Journey message -->
        <div v-if="journey.message" class="mt-6 p-4 border border-vintage-gold/10 rounded-lg bg-vintage-navy/50">
          <p class="text-vintage-cream/60 text-sm italic">{{ journey.message }}</p>
        </div>
      </div>

      <!-- Visual journey map -->
      <div class="border border-vintage-gold/10 rounded-lg overflow-hidden bg-vintage-dark/30">
        <canvas ref="mapCanvas" class="w-full h-64 md:h-96"></canvas>
      </div>

      <!-- Journey timeline -->
      <div class="mt-8 space-y-4">
        <h3 class="text-lg font-handwriting text-vintage-gold">旅程时间线</h3>
        <div class="relative pl-6 border-l border-vintage-gold/20 space-y-6">
          <div class="relative">
            <div class="absolute -left-[25px] w-3 h-3 rounded-full bg-vintage-gold/60"></div>
            <p class="text-sm text-vintage-cream/70">{{ formatDate(journey.departureDate) }}</p>
            <p class="text-xs text-vintage-cream/40">🕊️ 信鸽从时光驿站起飞</p>
          </div>

          <div v-if="journey.pathData?.waypoints?.length" class="relative">
            <div class="absolute -left-[25px] w-3 h-3 rounded-full bg-vintage-gold/30"></div>
            <p class="text-sm text-vintage-cream/70">飞行中</p>
            <p class="text-xs text-vintage-cream/40">已穿越 {{ journey.pathData.waypoints.length }} 个时空坐标</p>
          </div>

          <div v-if="journey.status === 'ARRIVED'" class="relative">
            <div class="absolute -left-[25px] w-3 h-3 rounded-full bg-green-400/60"></div>
            <p class="text-sm text-vintage-cream/70">{{ formatDate(journey.arrivalDate) }}</p>
            <p class="text-xs text-vintage-cream/40">✅ 信鸽抵达目的地，信件已送达</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useLettersStore } from '@/stores/letters'

const route = useRoute()
const lettersStore = useLettersStore()

const journey = ref<any>(null)
const loading = ref(true)
const mapCanvas = ref<HTMLCanvasElement | null>(null)
const letterId = ref('')

onMounted(async () => {
  try {
    const id = route.params.id as string
    journey.value = await lettersStore.fetchJourney(id)
    letterId.value = journey.value?.letter?.id

    // Draw the journey map
    if (mapCanvas.value && journey.value) {
      drawJourneyMap()
    }
  } catch (err) {
    console.error('Failed to load journey:', err)
  } finally {
    loading.value = false
  }
})

const statusClass = computed(() => {
  return journey.value?.status === 'FLYING'
    ? 'bg-blue-500/10 text-blue-400/80 border border-blue-500/20'
    : 'bg-green-500/10 text-green-400/80 border border-green-500/20'
})

function formatDate(dateStr: string) {
  if (!dateStr) return '未知'
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function drawJourneyMap() {
  const canvas = mapCanvas.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')!
  const rect = canvas.parentElement?.getBoundingClientRect()
  if (rect) {
    canvas.width = rect.width
    canvas.height = rect.height
  }

  const w = canvas.width
  const h = canvas.height

  // Night sky background
  const gradient = ctx.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, '#0a0520')
  gradient.addColorStop(1, '#1a1a4e')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, w, h)

  // Draw river
  const riverY = h * 0.6
  const riverGradient = ctx.createLinearGradient(0, riverY - 30, 0, riverY + 30)
  riverGradient.addColorStop(0, 'rgba(30, 60, 120, 0.1)')
  riverGradient.addColorStop(0.5, 'rgba(50, 100, 180, 0.2)')
  riverGradient.addColorStop(1, 'rgba(30, 60, 120, 0.1)')
  ctx.fillStyle = riverGradient
  ctx.fillRect(0, riverY - 30, w, 60)

  // Draw flight path
  const waypoints = (journey.value?.pathData as any)?.waypoints || []
  if (waypoints.length > 0) {
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.5)'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])

    waypoints.forEach((wp: any, i: number) => {
      const x = (wp.x / 100) * w
      const y = (wp.y / 100) * h
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.setLineDash([])

    // Draw waypoint dots
    waypoints.forEach((wp: any, i: number) => {
      const x = (wp.x / 100) * w
      const y = (wp.y / 100) * h
      ctx.fillStyle = i === waypoints.length - 1 ? 'rgba(201, 168, 76, 0.8)' : 'rgba(201, 168, 76, 0.3)'
      ctx.beginPath()
      ctx.arc(x, y, i === waypoints.length - 1 ? 4 : 2, 0, Math.PI * 2)
      ctx.fill()
    })
  } else {
    // Draw a default flight path
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.3)'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])

    const startX = w * 0.1
    const endX = w * 0.9
    for (let i = 0; i <= 100; i++) {
      const x = startX + (endX - startX) * (i / 100)
      const y = h * 0.3 + Math.sin(i * 0.1) * 30
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.setLineDash([])
  }

  // Draw start point
  ctx.fillStyle = '#C9A84C'
  ctx.beginPath()
  ctx.arc(w * 0.1, h * 0.3, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '12px serif'
  ctx.textAlign = 'center'
  ctx.fillText('🕊️ 出发', w * 0.1, h * 0.3 - 15)

  // Draw end point
  const endX = w * 0.9
  const endY = h * 0.3
  ctx.fillStyle = journey.value?.status === 'ARRIVED' ? '#4ade80' : '#C9A84C'
  ctx.beginPath()
  ctx.arc(endX, endY, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.fillText(journey.value?.status === 'ARRIVED' ? '✅ 已抵达' : '📍 目的地', endX, endY - 15)

  // Draw pigeon (current position)
  const progress = journey.value?.status === 'ARRIVED' ? 1 : 0.5
  const pigeonX = w * 0.1 + (endX - w * 0.1) * progress
  const pigeonY = h * 0.3 + Math.sin(progress * 10) * 30
  ctx.font = '24px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('🕊️', pigeonX, pigeonY)
}
</script>