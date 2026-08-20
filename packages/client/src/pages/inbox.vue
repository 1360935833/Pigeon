<template>
  <div class="min-h-screen bg-vintage-navy">
    <!-- Header -->
    <header class="border-b border-vintage-gold/10 bg-vintage-navy/80 backdrop-blur-sm sticky top-0 z-50">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2 text-vintage-gold font-handwriting text-xl">
          🕊️ 时空信鸽
        </router-link>
        <div class="flex items-center gap-4">
          <router-link to="/dashboard" class="px-4 py-2 border border-vintage-cream/20 text-vintage-cream/60 rounded-lg text-sm hover:border-vintage-gold/40 hover:text-vintage-gold transition-colors">
            ✉️ 发件箱
          </router-link>
          <router-link to="/write" class="px-4 py-2 bg-vintage-gold/20 border border-vintage-gold/40 text-vintage-gold rounded-lg text-sm hover:bg-vintage-gold/30 transition-colors">
            ✍️ 写信
          </router-link>
          <button @click="authStore.logout(); $router.push('/')" class="text-vintage-cream/40 hover:text-vintage-cream/70 text-sm transition-colors">
            退出
          </button>
        </div>
      </div>
    </header>

    <div class="max-w-6xl mx-auto px-4 py-8">
      <!-- Title -->
      <div class="mb-8">
        <h1 class="text-2xl font-handwriting text-vintage-gold">
          📬 收件箱
        </h1>
        <p class="text-vintage-cream/50 mt-1 text-sm">收到的信件</p>
      </div>

      <!-- Incoming pigeon notification -->
      <div v-if="incomingCount > 0"
           class="mb-6 p-4 border border-vintage-gold/20 rounded-lg bg-vintage-navy/50 text-center animate-float">
        <p class="text-vintage-gold text-lg">🕊️ 远方有 <strong>{{ incomingCount }}</strong> 封信正在飞来...</p>
        <p class="text-vintage-cream/40 text-sm mt-1">信鸽还在岁月长河中飞行，请耐心等待</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-3 gap-4 mb-8">
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.total }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">📬 共收</p>
        </div>
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.unread }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">📖 未读</p>
        </div>
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.incoming }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">🕊️ 飞来中</p>
        </div>
      </div>

      <!-- Filter tabs -->
      <div class="flex gap-2 mb-6 overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          @click="currentFilter = tab.value"
          :class="[
            'px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors',
            currentFilter === tab.value
              ? 'bg-vintage-gold/20 border border-vintage-gold/40 text-vintage-gold'
              : 'text-vintage-cream/50 border border-transparent hover:text-vintage-cream/70'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Letter list -->
      <div class="space-y-4">
        <div v-if="loading" class="text-center py-12">
          <p class="text-vintage-cream/30">加载中...</p>
        </div>

        <div v-else-if="filteredLetters.length === 0" class="text-center py-12">
          <p class="text-vintage-cream/30 text-lg mb-2">📭 还没有收到信</p>
          <p class="text-vintage-cream/20 text-sm">当有人给你寄信时，它会出现在这里</p>
        </div>

        <div
          v-for="letter in filteredLetters"
          :key="letter.id"
          class="p-4 border border-vintage-gold/10 rounded-lg hover:border-vintage-gold/30 transition-all cursor-pointer bg-vintage-dark/20"
          @click="openLetter(letter)"
        >
          <div class="flex items-center justify-between">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <!-- Unread indicator -->
                <span v-if="letter.status === 'DELIVERED'" class="w-2 h-2 bg-vintage-gold rounded-full flex-shrink-0"></span>
                <h3 class="font-serif text-vintage-cream truncate" :class="{ 'text-vintage-gold/90': letter.status === 'DELIVERED' }">
                  {{ letter.title }}
                </h3>
                <span :class="statusClass(letter.status)" class="text-xs px-2 py-0.5 rounded-full">
                  {{ statusLabel(letter.status) }}
                </span>
              </div>
              <p class="text-sm text-vintage-cream/40 mt-1 truncate">
                来自 {{ letter.sender?.name || '未知' }}
              </p>
              <p class="text-xs text-vintage-cream/30 mt-1">
                {{ formatDate(letter.scheduledDate) }}
                <template v-if="letter.mood"> · {{ moodEmoji(letter.mood) }} {{ letter.mood }}</template>
              </p>
            </div>
            <svg class="w-5 h-5 text-vintage-cream/20 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ToastNotification ref="toastRef" />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLettersStore } from '@/stores/letters'
import { onSocketEvent } from '@/services/socket'
import ToastNotification from '@/components/ToastNotification.vue'

const router = useRouter()
const authStore = useAuthStore()
const lettersStore = useLettersStore()

const currentFilter = ref('all')
const loading = ref(true)
const inboxLetters = ref<any[]>([])
const toastRef = ref<InstanceType<typeof ToastNotification> | null>(null)

const incomingCount = computed(() => lettersStore.incomingCount)

const tabs = [
  { label: '📬 全部', value: 'all' },
  { label: '✅ 新到', value: 'DELIVERED' },
  { label: '📖 已读', value: 'READ' }
]

let cleanupReceived: (() => void) | null = null

onMounted(async () => {
  inboxLetters.value = await lettersStore.fetchInboxLetters()
  loading.value = false

  // Listen for real-time letter received events
  cleanupReceived = onSocketEvent('letter:received', (data: any) => {
    // Refresh inbox
    lettersStore.fetchInboxLetters().then(fresh => {
      inboxLetters.value = fresh || []
    })
    // Also refresh incoming count
    lettersStore.fetchLetters()
    // Show toast notification
    toastRef.value?.addToast({
      type: 'success',
      title: '🕊️ 收到一封新信！',
      message: `「${data.title}」来自 ${data.senderName}`,
      duration: 8000
    })
    // Play notification sound
    try {
      const audioCtx = new AudioContext()
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.frequency.value = 880
      osc.type = 'sine'
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8)
      osc.start()
      osc.stop(audioCtx.currentTime + 0.8)
    } catch (_) { /* audio not supported */ }
  })
})

onUnmounted(() => {
  if (cleanupReceived) cleanupReceived()
})

const filteredLetters = computed(() => {
  if (currentFilter.value === 'all') return inboxLetters.value
  return inboxLetters.value.filter(l => l.status === currentFilter.value)
})

const stats = computed(() => {
  const letters = inboxLetters.value
  return {
    total: letters.length,
    unread: letters.filter(l => l.status === 'DELIVERED').length,
    incoming: incomingCount.value
  }
})

function statusClass(status: string) {
  const map: Record<string, string> = {
    DELIVERED: 'bg-green-500/10 text-green-400/80 border border-green-500/20',
    READ: 'bg-purple-500/10 text-purple-400/80 border border-purple-500/20'
  }
  return map[status] || ''
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    DELIVERED: '✅ 新到',
    READ: '📖 已读'
  }
  return map[status] || status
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

function openLetter(letter: any) {
  router.push(`/letter/${letter.id}`)
}
</script>