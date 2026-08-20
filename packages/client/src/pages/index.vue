<template>
  <div class="relative min-h-screen overflow-hidden">
    <!-- River of Time Canvas Background -->
    <canvas
      ref="canvasRef"
      class="absolute inset-0 w-full h-full"
    ></canvas>

    <!-- Stars overlay -->
    <div class="absolute inset-0 pointer-events-none">
      <div v-for="i in 50" :key="i"
        class="star absolute rounded-full"
        :style="{
          width: Math.random() * 2 + 1 + 'px',
          height: Math.random() * 2 + 1 + 'px',
          left: Math.random() * 100 + '%',
          top: Math.random() * 60 + '%',
          opacity: Math.random() * 0.5 + 0.3,
          animation: `glow ${Math.random() * 3 + 2}s ease-in-out infinite`,
          animationDelay: Math.random() * 3 + 's'
        }"
      ></div>
    </div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
      <!-- Logo & Title -->
      <div class="text-center mb-8 animate-float">
        <!-- Pigeon SVG -->
        <div class="w-24 h-24 mx-auto mb-6">
          <svg viewBox="0 0 100 100" class="w-full h-full">
            <defs>
              <linearGradient id="wing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#E8D5B7"/>
                <stop offset="100%" style="stop-color:#D4C4A8"/>
              </linearGradient>
            </defs>
            <g transform="translate(50,45)">
              <ellipse cx="0" cy="0" rx="18" ry="10" fill="url(#wing)" stroke="#8B6914" stroke-width="0.5"/>
              <path d="M-5,-5 Q-20,-20 -30,-10 Q-20,-5 -5,-2" fill="#D4C4A8" stroke="#8B6914" stroke-width="0.5">
                <animateTransform attributeName="transform" type="rotate" values="-5 0 0;5 0 0;-5 0 0" dur="0.8s" repeatCount="indefinite"/>
              </path>
              <path d="M5,-5 Q20,-20 30,-10 Q20,-5 5,-2" fill="#D4C4A8" stroke="#8B6914" stroke-width="0.5">
                <animateTransform attributeName="transform" type="rotate" values="5 0 0;-5 0 0;5 0 0" dur="0.8s" repeatCount="indefinite"/>
              </path>
              <circle cx="16" cy="-6" r="6" fill="#E8D5B7" stroke="#8B6914" stroke-width="0.5"/>
              <circle cx="18" cy="-7" r="1.5" fill="#2C1810"/>
              <circle cx="18.5" cy="-7.5" r="0.5" fill="white"/>
              <path d="M22,-6 L28,-5 L22,-4" fill="#C9A84C" stroke="#8B6914" stroke-width="0.3"/>
              <path d="M-18,0 Q-28,-5 -32,0 Q-28,3 -18,2" fill="#D4C4A8" stroke="#8B6914" stroke-width="0.5"/>
            </g>
          </svg>
        </div>

        <h1 class="text-5xl md:text-7xl font-handwriting text-vintage-gold mb-4 text-glow">
          时空信鸽
        </h1>
        <p class="text-lg md:text-xl text-vintage-cream/70 font-serif max-w-md mx-auto">
          穿越岁月长河，把信送到该送到的人手中
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 mt-8">
        <router-link
          v-if="!authStore.isAuthenticated"
          to="/register"
          class="px-8 py-3 bg-vintage-gold/20 border border-vintage-gold text-vintage-gold rounded-lg
                 hover:bg-vintage-gold/30 transition-all duration-300 text-center
                 font-serif tracking-wider"
        >
          开始写信
        </router-link>
        <router-link
          v-if="!authStore.isAuthenticated"
          to="/login"
          class="px-8 py-3 border border-vintage-cream/30 text-vintage-cream/80 rounded-lg
                 hover:bg-vintage-cream/10 transition-all duration-300 text-center
                 font-serif tracking-wider"
        >
          登录
        </router-link>
        <router-link
          v-if="authStore.isAuthenticated"
          to="/write"
          class="px-8 py-3 bg-vintage-gold/20 border border-vintage-gold text-vintage-gold rounded-lg
                 hover:bg-vintage-gold/30 transition-all duration-300 text-center
                 font-serif tracking-wider"
        >
          ✍️ 写一封新信
        </router-link>
        <router-link
          v-if="authStore.isAuthenticated"
          to="/dashboard"
          class="px-8 py-3 border border-vintage-cream/30 text-vintage-cream/80 rounded-lg
                 hover:bg-vintage-cream/10 transition-all duration-300 text-center
                 font-serif tracking-wider"
        >
          📬 我的发件
        </router-link>
        <router-link
          v-if="authStore.isAuthenticated"
          to="/inbox"
          class="px-8 py-3 border border-vintage-cream/30 text-vintage-cream/80 rounded-lg
                 hover:bg-vintage-cream/10 transition-all duration-300 text-center
                 font-serif tracking-wider"
        >
          📥 收件箱
        </router-link>
      </div>

      <!-- Floating memory (random public letter) -->
      <div v-if="randomLetter" class="mt-12 max-w-md mx-auto text-center">
        <div class="p-4 border border-vintage-gold/20 rounded-lg bg-vintage-navy/50 backdrop-blur-sm">
          <p class="text-xs text-vintage-gold/60 mb-2">📜 岁月长河中漂流的记忆</p>
          <p class="text-sm text-vintage-cream/60 italic">"{{ randomLetter.title }}"</p>
          <p class="text-xs text-vintage-cream/40 mt-1">— {{ randomLetter.sender?.name }}</p>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <svg class="w-6 h-6 text-vintage-gold/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLettersStore } from '@/stores/letters'

const authStore = useAuthStore()
const lettersStore = useLettersStore()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const randomLetter = ref<any>(null)

// River of Time Canvas Animation
onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')!
  let animationId: number
  let time = 0

  function resize() {
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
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

  // Generate particles (years floating in the river)
  const years = ['1990', '1995', '2000', '2005', '2010', '2015', '2020', '2024', '2025', '2026']
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: Math.random() * (canvas?.width || 1000),
      y: canvas ? canvas.height * (0.4 + Math.random() * 0.4) : 500,
      size: Math.random() * 14 + 10,
      speed: 0.3 + Math.random() * 0.5,
      opacity: Math.random() * 0.3 + 0.1,
      year: years[Math.floor(Math.random() * years.length)]
    })
  }

  // Stars
  const stars: Array<{ x: number; y: number; size: number; twinkleSpeed: number }> = []
  for (let i = 0; i < 100; i++) {
    stars.push({
      x: Math.random() * (canvas?.width || 1000),
      y: Math.random() * (canvas?.height || 800) * 0.6,
      size: Math.random() * 1.5 + 0.5,
      twinkleSpeed: 0.02 + Math.random() * 0.03
    })
  }

  function draw() {
    if (!canvas) return
    time += 0.005

    // Night sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#0a0520')
    gradient.addColorStop(0.3, '#1a0a2e')
    gradient.addColorStop(0.5, '#1a1a4e')
    gradient.addColorStop(0.7, '#1a2a5e')
    gradient.addColorStop(1, '#0a0a2e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw stars
    stars.forEach(star => {
      const twinkle = Math.sin(time * 10 + star.x * 0.1) * 0.3 + 0.7
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.8})`
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    })

    // Draw river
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
    ctx.strokeStyle = 'rgba(100, 150, 220, 0.08)'
    ctx.lineWidth = 1
    for (let i = 0; i < 20; i++) {
      const y = riverY - riverHeight / 2 + (i / 20) * riverHeight
      ctx.beginPath()
      for (let x = 0; x < canvas.width; x += 5) {
        const wave = Math.sin((x + time * 200) * 0.005 + i) * 3
        ctx.lineTo(x, y + wave)
      }
      ctx.stroke()
    }

    // Light reflections on water
    for (let i = 0; i < 5; i++) {
      const x = (time * 100 + i * 200) % (canvas.width + 200) - 100
      const y = riverY + Math.sin(time * 2 + i) * 30
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20)
      gradient.addColorStop(0, 'rgba(201, 168, 76, 0.1)')
      gradient.addColorStop(1, 'rgba(201, 168, 76, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(x - 20, y - 20, 40, 40)
    }

    // Draw floating years
    particles.forEach(p => {
      p.x -= p.speed
      if (p.x < -50) {
        p.x = canvas.width + 50
        p.y = canvas.height * (0.4 + Math.random() * 0.3)
      }

      // Year text
      ctx.font = `${p.size}px "ZCOOL XiaoWei", serif`
      ctx.fillStyle = `rgba(201, 168, 76, ${p.opacity})`
      ctx.textAlign = 'center'
      ctx.fillText(p.year, p.x, p.y)
    })

    // Draw moonlight
    const moonX = canvas.width * 0.8
    const moonY = canvas.height * 0.15
    const moonGradient = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 80)
    moonGradient.addColorStop(0, 'rgba(255, 250, 230, 0.6)')
    moonGradient.addColorStop(0.3, 'rgba(255, 250, 230, 0.2)')
    moonGradient.addColorStop(1, 'rgba(255, 250, 230, 0)')
    ctx.fillStyle = moonGradient
    ctx.beginPath()
    ctx.arc(moonX, moonY, 80, 0, Math.PI * 2)
    ctx.fill()

    // Moon crescent
    ctx.fillStyle = 'rgba(255, 250, 230, 0.9)'
    ctx.beginPath()
    ctx.arc(moonX, moonY, 25, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0a0520'
    ctx.beginPath()
    ctx.arc(moonX + 8, moonY - 5, 20, 0, Math.PI * 2)
    ctx.fill()

    animationId = requestAnimationFrame(draw)
  }

  draw()

  // Fetch random public letter
  lettersStore.getRandomPublicLetter().then(letter => {
    randomLetter.value = letter
  })

  onUnmounted(() => {
    cancelAnimationFrame(animationId)
    window.removeEventListener('resize', resize)
  })
})
</script>

<style scoped>
.star {
  background-color: #fff;
}
</style>