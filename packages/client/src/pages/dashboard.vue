<template>
  <div class="min-h-screen bg-vintage-navy">
    <!-- Header -->
    <header class="border-b border-vintage-gold/10 bg-vintage-navy/80 backdrop-blur-sm sticky top-0 z-50">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2 text-vintage-gold font-handwriting text-xl">
          🕊️ 时空信鸽
        </router-link>
        <div class="flex items-center gap-4">
          <router-link to="/inbox" class="px-4 py-2 border border-vintage-cream/20 text-vintage-cream/60 rounded-lg text-sm hover:border-vintage-gold/40 hover:text-vintage-gold transition-colors">
            📬 收件箱
            <span v-if="incomingCount > 0" class="ml-1 px-1.5 py-0.5 bg-vintage-gold/20 text-vintage-gold text-xs rounded-full">{{ incomingCount }}</span>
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
      <!-- Email verification banner -->
      <div v-if="authStore.user && !authStore.user.emailVerified" class="mb-6 p-4 border border-amber-500/30 rounded-lg bg-amber-500/10">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center gap-3">
            <span class="text-2xl">📧</span>
            <div>
              <p class="text-sm text-amber-200/90">验证你的邮箱地址</p>
              <p class="text-xs text-amber-200/50">验证后可以收到信件送达通知和密码重置邮件</p>
            </div>
          </div>
          <button
            @click="resendVerification"
            :disabled="sendingVerification"
            class="px-4 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-200 rounded-lg text-sm hover:bg-amber-500/30 transition-colors disabled:opacity-50"
          >
            {{ sendingVerification ? '发送中...' : '重新发送验证邮件' }}
          </button>
        </div>
      </div>

      <!-- Welcome -->
      <div class="mb-8">
        <h1 class="text-2xl font-handwriting text-vintage-gold">
          你好，{{ authStore.user?.name }}
        </h1>
        <p class="text-vintage-cream/50 mt-1 text-sm">我的发件箱</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.sent }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">✉️ 已发送</p>
        </div>
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.flying }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">🕊️ 飞行中</p>
        </div>
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.delivered }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">✅ 已送达</p>
        </div>
        <div class="p-4 border border-vintage-gold/10 rounded-lg bg-vintage-dark/30">
          <p class="text-2xl font-handwriting text-vintage-gold">{{ stats.read }}</p>
          <p class="text-xs text-vintage-cream/50 mt-1">📖 已读</p>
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
          <p class="text-vintage-cream/30 text-lg mb-2">📭 还没有发过信</p>
          <router-link to="/write" class="text-vintage-gold/60 hover:text-vintage-gold text-sm">
            写第一封信 →
          </router-link>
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
                <h3 class="font-serif text-vintage-cream truncate">{{ letter.title }}</h3>
                <span :class="statusClass(letter.status)" class="text-xs px-2 py-0.5 rounded-full">
                  {{ statusLabel(letter.status) }}
                </span>
              </div>
              <p class="text-sm text-vintage-cream/40 mt-1 truncate">
                寄给 {{ letter.receiver?.name || letter.receiverName || letter.receiverEmail || '未知' }}
              </p>
              <p class="text-xs text-vintage-cream/30 mt-1">
                {{ formatDate(letter.scheduledDate) }}
                <template v-if="letter.mood"> · {{ moodEmoji(letter.mood) }} {{ letter.mood }}</template>
              </p>
            </div>

            <!-- Flying pigeon icon for in-flight letters -->
            <div v-if="letter.status === 'PENDING' || letter.status === 'FLYING'" class="mr-2">
              <svg class="w-6 h-6 text-vintage-gold/50 animate-float" viewBox="0 0 100 100">
                <g transform="translate(50,45)">
                  <ellipse cx="0" cy="0" rx="14" ry="8" fill="#E8D5B7"/>
                  <path d="M-4,-4 Q-16,-16 -24,-8 Q-16,-3 -4,-1" fill="#D4C4A8">
                    <animateTransform attributeName="transform" type="rotate" values="-5 0 0;5 0 0;-5 0 0" dur="0.6s" repeatCount="indefinite"/>
                  </path>
                  <path d="M4,-4 Q16,-16 24,-8 Q16,-3 4,-1" fill="#D4C4A8">
                    <animateTransform attributeName="transform" type="rotate" values="5 0 0;-5 0 0;5 0 0" dur="0.6s" repeatCount="indefinite"/>
                  </path>
                  <circle cx="12" cy="-5" r="5" fill="#E8D5B7"/>
                  <circle cx="14" cy="-6" r="1.2" fill="#2C1810"/>
                  <path d="M17,-5 L22,-4.5 L17,-4" fill="#C9A84C"/>
                  <path d="M-14,0 Q-22,-4 -26,0 Q-22,2 -14,1" fill="#D4C4A8"/>
                </g>
              </svg>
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
const toastRef = ref<InstanceType<typeof ToastNotification> | null>(null)
const sendingVerification = ref(false)

const incomingCount = computed(() => lettersStore.incomingCount)

const tabs = [
  { label: '📬 全部', value: 'all' },
  { label: '🕊️ 飞行中', value: 'FLYING' },
  { label: '✅ 已送达', value: 'DELIVERED' },
  { label: '📖 已读', value: 'READ' }
]

let cleanupDelivered: (() => void) | null = null
let cleanupRead: (() => void) | null = null

onMounted(async () => {
  await lettersStore.fetchSentLetters()
  loading.value = false

  // Listen for real-time delivery events
  cleanupDelivered = onSocketEvent('letter:delivered', (data: any) => {
    // Refresh sent letters
    lettersStore.fetchSentLetters()
    // Show toast notification
    toastRef.value?.addToast({
      type: 'success',
      icon: '✅',
      title: '信鸽已送达！',
      message: `「${data.title}」已到达 ${data.receiverName} 手中`,
      duration: 8000
    })
  })

  // Listen for read receipts
  cleanupRead = onSocketEvent('letter:read', (data: any) => {
    lettersStore.fetchSentLetters()
    toastRef.value?.addToast({
      type: 'info',
      icon: '📖',
      title: '信件已被阅读',
      message: `「${data.title}」${data.receiverName} 已读`,
      duration: 6000
    })
  })
})

onUnmounted(() => {
  if (cleanupDelivered) cleanupDelivered()
  if (cleanupRead) cleanupRead()
})

async function resendVerification() {
  sendingVerification.value = true
  try {
    const { default: api } = await import('@/services/api')
    await api.post('/auth/resend-verification')
    toastRef.value?.addToast({
      type: 'info',
      title: '📧 验证邮件已发送',
      message: '请查收你的邮箱',
      duration: 5000
    })
  } catch (err: any) {
    toastRef.value?.addToast({
      type: 'warning',
      title: '发送失败',
      message: err.response?.data?.error || '请稍后重试',
      duration: 5000
    })
  } finally {
    sendingVerification.value = false
  }
}

const filteredLetters = computed(() => {
  const letters = lettersStore.letters
  if (currentFilter.value === 'all') {
    // Show all but group: flying first, then delivered, then read
    return [...letters].sort((a, b) => {
      const statusOrder: Record<string, number> = { PENDING: 0, FLYING: 1, DELIVERED: 2, READ: 3 }
      return (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99)
    })
  }
  if (currentFilter.value === 'FLYING') {
    return letters.filter(l => l.status === 'PENDING' || l.status === 'FLYING')
  }
  return letters.filter(l => l.status === currentFilter.value)
})

const stats = computed(() => {
  const letters = lettersStore.letters
  return {
    sent: letters.length,
    flying: letters.filter(l => l.status === 'PENDING' || l.status === 'FLYING').length,
    delivered: letters.filter(l => l.status === 'DELIVERED').length,
    read: letters.filter(l => l.status === 'READ').length
  }
})

function statusClass(status: string) {
  const map: Record<string, string> = {
    PENDING: 'bg-yellow-500/10 text-yellow-400/80 border border-yellow-500/20',
    FLYING: 'bg-blue-500/10 text-blue-400/80 border border-blue-500/20',
    DELIVERED: 'bg-green-500/10 text-green-400/80 border border-green-500/20',
    READ: 'bg-purple-500/10 text-purple-400/80 border border-purple-500/20'
  }
  return map[status] || ''
}

function statusLabel(status: string) {
  const map: Record<string, string> = {
    PENDING: '🕊️ 飞行中',
    FLYING: '🕊️ 飞行中',
    DELIVERED: '✅ 已送达',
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