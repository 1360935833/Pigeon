<template>
  <div class="min-h-screen bg-vintage-navy flex items-center justify-center px-4 py-12">
    <div v-if="loading" class="text-vintage-cream/30">加载中...</div>

    <div v-else-if="!letter" class="text-center">
      <p class="text-vintage-cream/30 text-lg">信件不存在</p>
      <router-link to="/dashboard" class="text-vintage-gold/60 hover:text-vintage-gold text-sm mt-4 inline-block">返回</router-link>
    </div>

    <div v-else class="w-full max-w-2xl">
      <!-- Letter status - Pigeon Flight animation for in-transit letters -->
      <div v-if="letter.status === 'PENDING' || letter.status === 'FLYING'" class="w-full max-w-2xl mx-auto">
        <!-- Back button -->
        <div class="mb-6">
          <router-link :to="backRoute" class="text-vintage-cream/50 hover:text-vintage-cream/70 flex items-center gap-2 text-sm transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            返回
          </router-link>
        </div>

        <div class="text-center mb-6">
          <h2 class="text-2xl font-handwriting text-vintage-gold mb-2">🕊️ 信鸽正在路上</h2>
          <p class="text-vintage-cream/50">这封信将在 {{ formatDate(letter.scheduledDate) }} 送达</p>
        </div>

        <!-- Pigeon Flight Canvas -->
        <div class="h-[28rem] rounded-lg overflow-hidden border border-vintage-gold/20 mb-4">
          <PigeonFlight
            ref="pigeonFlightRef"
            :title="letter.title"
            :scheduled-date="letter.scheduledDate"
            :created-at="letter.createdAt"
            @arrived="onPigeonArrived"
          />
        </div>

        <div class="text-center">
          <div class="p-4 border border-vintage-gold/10 rounded-lg inline-block bg-vintage-dark/30">
            <p class="text-sm text-vintage-cream/40">寄信人：{{ letter.sender?.name || '我' }}</p>
            <p class="text-sm text-vintage-cream/40 mt-1">预计到达：{{ formatDate(letter.scheduledDate) }}</p>
          </div>
          <router-link
            v-if="letter.journey"
            :to="`/journey/${letter.journey.id}`"
            class="mt-4 inline-block px-6 py-2 border border-vintage-gold/40 text-vintage-gold rounded-lg hover:bg-vintage-gold/10 transition-colors"
          >
            追踪信鸽位置
          </router-link>
        </div>
      </div>

      <!-- Letter envelope (for delivered/read letters) -->
      <div v-else>
        <!-- Back button -->
        <div class="mb-6">
          <router-link :to="backRoute" class="text-vintage-cream/50 hover:text-vintage-cream/70 flex items-center gap-2 text-sm transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            返回
          </router-link>
        </div>
        <!-- Envelope (closed -> open animation) -->
        <div
          class="relative bg-gradient-to-br from-vintage-paper to-vintage-cream rounded-lg p-1 shadow-2xl"
          :class="{ 'cursor-pointer': !isOpen }"
          @click="openEnvelope"
        >
          <div class="bg-vintage-paper rounded-lg p-8 md:p-12 paper-texture">
            <!-- Seal -->
            <div v-if="!isOpen" class="text-center py-16">
              <div class="w-20 h-20 mx-auto mb-6 bg-vintage-seal rounded-full flex items-center justify-center shadow-lg">
                <span class="text-vintage-cream text-2xl">✉</span>
              </div>
              <h2 class="text-2xl font-handwriting text-vintage-dark mb-2">一封来自时光的信</h2>
              <p class="text-vintage-brown/60">点击开启</p>
            </div>

            <!-- Letter content -->
            <div v-else class="animate-[fadeIn_1s_ease]">
              <!-- Header -->
              <div class="text-center mb-8 border-b border-vintage-brown/20 pb-6">
                <h1 class="text-3xl md:text-4xl font-handwriting text-vintage-dark leading-relaxed">
                  {{ letter.title }}
                </h1>
                <div class="flex items-center justify-center gap-4 mt-4 text-sm text-vintage-brown/60">
                  <span>{{ letter.sender?.name }}</span>
                  <span>·</span>
                  <span>{{ formatDate(letter.createdAt) }}</span>
                  <span v-if="letter.mood">·</span>
                  <span v-if="letter.mood">{{ moodEmoji(letter.mood) }} {{ letter.mood }}</span>
                </div>
              </div>

              <!-- Content -->
              <div class="font-handwriting text-xl md:text-2xl text-vintage-dark leading-relaxed whitespace-pre-wrap"
                   style="min-height: 200px;">
                {{ letter.content }}
              </div>

              <!-- Footer -->
              <div class="mt-8 pt-6 border-t border-vintage-brown/20 text-center">
                <p class="text-vintage-brown/40 text-sm">
                  — 穿越岁月长河，{{ formatDate(letter.scheduledDate) }} 送达 —
                </p>
                <div v-if="letter.journey?.message" class="mt-4 text-vintage-brown/50 text-xs italic">
                  🕊️ {{ letter.journey.message }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-center gap-4 mt-8">
          <router-link
            v-if="letter.journey"
            :to="`/journey/${letter.journey.id}`"
            class="px-4 py-2 border border-vintage-gold/30 text-vintage-gold rounded-lg text-sm hover:bg-vintage-gold/10 transition-colors"
          >
            🕊️ 查看旅程
          </router-link>
          <button
            @click="shareLetter"
            class="px-4 py-2 border border-vintage-cream/20 text-vintage-cream/60 rounded-lg text-sm hover:bg-vintage-cream/5 transition-colors"
          >
            📤 分享
          </button>
        </div>
      </div>
    </div>
  </div>
  <ToastNotification ref="toastRef" />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLettersStore } from '@/stores/letters'
import { onSocketEvent } from '@/services/socket'
import PigeonFlight from '@/components/PigeonFlight.vue'
import ToastNotification from '@/components/ToastNotification.vue'

const route = useRoute()
const authStore = useAuthStore()
const lettersStore = useLettersStore()

const letter = ref<any>(null)
const loading = ref(true)
const isOpen = ref(false)
const pigeonFlightRef = ref<InstanceType<typeof PigeonFlight> | null>(null)
const toastRef = ref<InstanceType<typeof ToastNotification> | null>(null)
let cleanupDelivered: (() => void) | null = null

const backRoute = computed(() => {
  if (!letter.value) return '/dashboard'
  // If current user is the receiver, go back to inbox
  if (letter.value.receiverId === authStore.user?.id) return '/inbox'
  return '/dashboard'
})

onMounted(async () => {
  try {
    const id = route.params.id as string
    const key = route.params.key as string

    if (key) {
      letter.value = await lettersStore.unlockLetter(key)
    } else if (id) {
      letter.value = await lettersStore.fetchLetter(id)
    }

    // Auto-open if already read
    if (letter.value?.status === 'READ' || letter.value?.status === 'DELIVERED') {
      isOpen.value = true
      triggerConfetti()
    }

    // Listen for real-time delivery event while viewing this letter
    if (letter.value?.status === 'PENDING' || letter.value?.status === 'FLYING') {
      cleanupDelivered = onSocketEvent('letter:delivered', (data: any) => {
        if (data.letterId === letter.value?.id) {
          // Letter was delivered! Refresh and show
          refreshLetter()
        }
      })
    }
  } catch (err) {
    console.error('Failed to load letter:', err)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (cleanupDelivered) cleanupDelivered()
})

async function refreshLetter() {
  try {
    const id = route.params.id as string
    const fresh = await lettersStore.fetchLetter(id)
    if (fresh && (fresh.status === 'DELIVERED' || fresh.status === 'READ')) {
      letter.value = fresh
      isOpen.value = true
      triggerConfetti()
      toastRef.value?.addToast({
        type: 'success',
        title: '✅ 信件已送达！',
        message: '信鸽已抵达彼岸',
        duration: 5000
      })
    }
  } catch (_) { /* ignore */ }
}

function triggerConfetti() {
  if (letter.value?.status === 'DELIVERED') {
    setTimeout(() => {
      import('canvas-confetti').then(confetti => {
        confetti.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#C9A84C', '#F5E6D3', '#8B6914', '#8B0000']
        })
      })
    }, 500)
  }
}

function onPigeonArrived() {
  console.log('🕊️ 信鸽已抵达彼岸（动画结束）')
}

function openEnvelope() {
  if (!isOpen.value) {
    isOpen.value = true
  }
}

function moodEmoji(mood: string) {
  const map: Record<string, string> = {
    '思念': '💭',
    '期许': '🌟',
    '遗憾': '🍂',
    '感恩': '🙏',
    '祝福': '🎋',
    '告白': '💕',
    '回忆': '📷',
    '问候': '☀️'
  }
  return map[mood] || '💌'
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

function shareLetter() {
  if (navigator.share) {
    navigator.share({
      title: '时空信鸽',
      text: `${letter.value?.sender?.name} 通过时空信鸽给你寄了一封信「${letter.value?.title}」`,
      url: window.location.href
    }).catch(() => {})
  } else {
    // Copy link to clipboard
    navigator.clipboard.writeText(window.location.href)
    alert('链接已复制到剪贴板')
  }
}
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>