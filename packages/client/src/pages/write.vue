<template>
  <div class="min-h-screen bg-vintage-navy">
    <header class="border-b border-vintage-gold/10 bg-vintage-navy/80 backdrop-blur-sm sticky top-0 z-50">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <router-link to="/dashboard" class="text-vintage-cream/50 hover:text-vintage-cream/70 flex items-center gap-2 text-sm transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          返回
        </router-link>
        <span class="text-vintage-gold font-handwriting text-lg">✍️ 写信</span>
        <div class="w-16"></div>
      </div>
    </header>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <!-- Pigeon release animation -->
      <div v-if="showReleaseAnimation" class="fixed inset-0 z-50 flex items-center justify-center bg-vintage-navy/90 backdrop-blur-sm">
        <div class="text-center">
          <div class="pigeon-release mb-6">
            <svg viewBox="0 0 100 100" class="w-32 h-32 mx-auto">
              <g transform="translate(50,45)">
                <ellipse cx="0" cy="0" rx="18" ry="10" fill="#E8D5B7" stroke="#8B6914" stroke-width="0.5"/>
                <path d="M-5,-5 Q-20,-20 -30,-10 Q-20,-5 -5,-2" fill="#D4C4A8" stroke="#8B6914" stroke-width="0.5">
                  <animateTransform attributeName="transform" type="rotate" values="-5 0 0;5 0 0;-5 0 0" dur="0.6s" repeatCount="indefinite"/>
                </path>
                <path d="M5,-5 Q20,-20 30,-10 Q20,-5 5,-2" fill="#D4C4A8" stroke="#8B6914" stroke-width="0.5">
                  <animateTransform attributeName="transform" type="rotate" values="5 0 0;-5 0 0;5 0 0" dur="0.6s" repeatCount="indefinite"/>
                </path>
                <circle cx="16" cy="-6" r="6" fill="#E8D5B7" stroke="#8B6914" stroke-width="0.5"/>
                <circle cx="18" cy="-7" r="1.5" fill="#2C1810"/>
                <path d="M22,-6 L28,-5 L22,-4" fill="#C9A84C"/>
                <path d="M-18,0 Q-28,-5 -32,0 Q-28,3 -18,2" fill="#D4C4A8"/>
              </g>
            </svg>
          </div>
          <h2 class="text-2xl font-handwriting text-vintage-gold mb-2">🕊️ 信鸽已起飞！</h2>
          <p class="text-vintage-cream/60">
            <template v-if="isTimedSend">
              它将穿越岁月长河，在 {{ formatDate(form.scheduledDate) }} 送达
            </template>
            <template v-else>
              信鸽正在飞往收件人的路上...
            </template>
          </p>
          <button
            @click="showReleaseAnimation = false; $router.push('/dashboard')"
            class="mt-8 px-6 py-2 border border-vintage-gold/40 text-vintage-gold rounded-lg hover:bg-vintage-gold/10 transition-colors"
          >
            查看我的信件
          </button>
        </div>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Recipient -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm text-vintage-cream/70 mb-2">收件人邮箱</label>
            <input
              v-model="form.receiverEmail"
              type="email"
              placeholder="对方的邮箱（选填）"
              class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                     text-vintage-cream placeholder-vintage-cream/30
                     focus:outline-none focus:border-vintage-gold/50 transition-colors"
            />
          </div>
          <div>
            <label class="block text-sm text-vintage-cream/70 mb-2">收件人昵称</label>
            <input
              v-model="form.receiverName"
              type="text"
              placeholder="如何称呼对方（选填）"
              class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                     text-vintage-cream placeholder-vintage-cream/30
                     focus:outline-none focus:border-vintage-gold/50 transition-colors"
            />
          </div>
        </div>

        <!-- Title -->
        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">信件标题</label>
          <input
            v-model="form.title"
            type="text"
            required
            placeholder="给这封信取个名字"
            maxlength="100"
            class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                   text-vintage-cream placeholder-vintage-cream/30
                   focus:outline-none focus:border-vintage-gold/50 transition-colors"
          />
        </div>

        <!-- Send Time Button -->
        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">发送时间</label>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              @click="setImmediateSend"
              :class="[
                'px-4 py-2.5 rounded-lg text-sm transition-all border',
                !isTimedSend
                  ? 'bg-vintage-gold/20 border-vintage-gold/40 text-vintage-gold'
                  : 'border-vintage-gold/10 text-vintage-cream/50 hover:text-vintage-cream/70'
              ]"
            >
              📨 立即发送
            </button>
            <button
              type="button"
              @click="toggleTimedSend"
              :class="[
                'px-4 py-2.5 rounded-lg text-sm transition-all border',
                isTimedSend
                  ? 'bg-vintage-gold/20 border-vintage-gold/40 text-vintage-gold'
                  : 'border-vintage-gold/10 text-vintage-cream/50 hover:text-vintage-cream/70'
              ]"
            >
              🕊️ 定时发送
            </button>

            <!-- Date picker (shown when timed send is selected) -->
            <div v-if="isTimedSend" class="w-full mt-2">
              <input
                v-model="form.scheduledDate"
                type="datetime-local"
                :min="minDate"
                class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                       text-vintage-cream
                       focus:outline-none focus:border-vintage-gold/50 transition-colors
                       [color-scheme:dark]"
              />
              <p v-if="form.scheduledDate" class="text-xs text-vintage-gold/60 mt-1">
                🕊️ 信鸽将在 {{ formatDate(form.scheduledDate) }} 送达
              </p>
            </div>
            <p v-else class="text-xs text-vintage-cream/40">
              信鸽即刻起飞，快速送达
            </p>
          </div>
        </div>

        <!-- Mood Selector -->
        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">此时的心情</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="mood in moods"
              :key="mood.value"
              type="button"
              @click="form.mood = form.mood === mood.value ? '' : mood.value"
              :class="[
                'px-3 py-1.5 rounded-lg text-sm transition-all border',
                form.mood === mood.value
                  ? 'bg-vintage-gold/20 border-vintage-gold/40 text-vintage-gold'
                  : 'border-vintage-gold/10 text-vintage-cream/50 hover:text-vintage-cream/70 hover:border-vintage-gold/20'
              ]"
            >
              {{ mood.emoji }} {{ mood.label }}
            </button>
          </div>
        </div>

        <!-- Letter Content -->
        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">信的内容</label>
          <textarea
            v-model="form.content"
            required
            rows="12"
            placeholder="写下你想说的话..."
            maxlength="10000"
            class="w-full px-4 py-4 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                   text-vintage-cream placeholder-vintage-cream/30 font-handwriting text-lg leading-relaxed
                   focus:outline-none focus:border-vintage-gold/50 transition-colors resize-y"
          ></textarea>
          <p class="text-xs text-vintage-cream/30 text-right mt-1">{{ form.content.length }}/10000</p>
        </div>

        <!-- Options -->
        <div class="flex items-center gap-2">
          <input
            v-model="form.isPublic"
            type="checkbox"
            id="isPublic"
            class="rounded border-vintage-gold/30 bg-vintage-dark/50"
          />
          <label for="isPublic" class="text-sm text-vintage-cream/50">允许这封信在岁月长河中漂流（匿名展示给其他人）</label>
        </div>

        <!-- Submit -->
        <div class="text-center pt-4">
          <button
            type="submit"
            :disabled="submitting"
            class="px-12 py-4 bg-vintage-gold/20 border-2 border-vintage-gold text-vintage-gold rounded-lg
                   hover:bg-vintage-gold/30 transition-all duration-300 font-handwriting text-xl
                   disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ submitting ? '🕊️ 放飞中...' : isTimedSend ? '🕊️ 放飞信鸽' : '📨 立即发送' }}
          </button>
          <p class="text-xs text-vintage-cream/30 mt-3">
            <template v-if="isTimedSend">
              信鸽将穿越岁月长河，在指定时间送达
            </template>
            <template v-else>
              信鸽即刻起飞，收件人将很快收到
            </template>
          </p>
        </div>

        <p v-if="error" class="text-red-400/80 text-sm text-center">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLettersStore } from '@/stores/letters'

const router = useRouter()
const lettersStore = useLettersStore()

const submitting = ref(false)
const error = ref('')
const showReleaseAnimation = ref(false)
const isTimedSend = ref(false)

const moods = [
  { value: '思念', emoji: '💭', label: '思念' },
  { value: '期许', emoji: '🌟', label: '期许' },
  { value: '感恩', emoji: '🙏', label: '感恩' },
  { value: '祝福', emoji: '🎋', label: '祝福' },
  { value: '告白', emoji: '💕', label: '告白' },
  { value: '回忆', emoji: '📷', label: '回忆' },
  { value: '遗憾', emoji: '🍂', label: '遗憾' },
  { value: '问候', emoji: '☀️', label: '问候' }
]

const minDate = computed(() => {
  const now = new Date()
  now.setMinutes(now.getMinutes() + 5)
  return now.toISOString().slice(0, 16)
})

const form = ref({
  title: '',
  content: '',
  scheduledDate: '',
  receiverEmail: '',
  receiverName: '',
  mood: '',
  isPublic: false
})

function setImmediateSend() {
  isTimedSend.value = false
  form.value.scheduledDate = ''
}

function toggleTimedSend() {
  isTimedSend.value = true
  // Set default to tomorrow if no date set
  if (!form.value.scheduledDate) {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(9, 0, 0, 0)
    form.value.scheduledDate = tomorrow.toISOString().slice(0, 16)
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

async function handleSubmit() {
  error.value = ''

  // Determine scheduled date
  let scheduledDate: string
  if (isTimedSend.value && form.value.scheduledDate) {
    scheduledDate = form.value.scheduledDate
    const scheduled = new Date(scheduledDate)
    if (scheduled <= new Date()) {
      error.value = '送达时间必须是将来的时间'
      return
    }
  } else {
    // Immediate send: set to 1 minute from now so it gets picked up quickly
    const now = new Date()
    now.setMinutes(now.getMinutes() + 1)
    scheduledDate = now.toISOString()
  }

  submitting.value = true
  try {
    await lettersStore.createLetter({
      title: form.value.title,
      content: form.value.content,
      scheduledDate,
      receiverEmail: form.value.receiverEmail || undefined,
      receiverName: form.value.receiverName || undefined,
      mood: form.value.mood || undefined,
      isPublic: form.value.isPublic
    })

    // Show release animation
    showReleaseAnimation.value = true
  } catch (err: any) {
    error.value = err.response?.data?.error || '发送失败，请重试'
  } finally {
    submitting.value = false
  }
}
</script>