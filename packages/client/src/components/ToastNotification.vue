<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto max-w-sm backdrop-blur-md rounded-xl border shadow-2xl px-5 py-4
                 animate-[slideIn_0.4s_ease-out]"
          :class="toastClasses(toast.type)"
        >
          <div class="flex items-start gap-3">
            <span class="text-lg flex-shrink-0">{{ toast.icon }}</span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium">{{ toast.title }}</p>
              <p v-if="toast.message" class="text-xs mt-0.5 opacity-70">{{ toast.message }}</p>
            </div>
            <button
              @click="dismiss(toast.id)"
              class="flex-shrink-0 text-xs opacity-40 hover:opacity-80 transition-opacity ml-2"
            >
              ✕
            </button>
          </div>
          <!-- Progress bar auto-dismiss -->
          <div
            class="mt-2 h-0.5 rounded-full overflow-hidden"
            :class="toast.progressClass"
          >
            <div
              class="h-full bg-current rounded-full transition-all duration-[5000ms] ease-linear"
              :style="{ width: toast.remaining > 0 ? (toast.remaining / toast.duration) * 100 + '%' : '0%' }"
            ></div>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'

export interface Toast {
  id: string
  type: 'success' | 'info' | 'warning'
  icon: string
  title: string
  message?: string
  duration: number
  remaining: number
  progressClass: string
  timer?: ReturnType<typeof setTimeout>
}

const toasts = ref<Toast[]>([])

function toastClasses(type: string) {
  const map: Record<string, string> = {
    success: 'bg-emerald-900/80 border-emerald-600/30 text-emerald-100',
    info: 'bg-vintage-navy/90 border-vintage-gold/30 text-vintage-cream',
    warning: 'bg-amber-900/80 border-amber-600/30 text-amber-100'
  }
  return map[type] || map.info
}

function addToast(opts: {
  type?: 'success' | 'info' | 'warning'
  icon?: string
  title: string
  message?: string
  duration?: number
}) {
  const id = Math.random().toString(36).slice(2, 9)
  const duration = opts.duration || 5000
  const iconMap: Record<string, string> = {
    success: '✅',
    info: '🕊️',
    warning: '⚠️'
  }
  const progressMap: Record<string, string> = {
    success: 'bg-emerald-500/30',
    info: 'bg-vintage-gold/30',
    warning: 'bg-amber-500/30'
  }

  const toast: Toast = {
    id,
    type: opts.type || 'info',
    icon: opts.icon || iconMap[opts.type || 'info'],
    title: opts.title,
    message: opts.message,
    duration,
    remaining: duration,
    progressClass: progressMap[opts.type || 'info'],
    timer: setTimeout(() => dismiss(id), duration)
  }

  toasts.value.push(toast)

  // Animate progress bar
  const start = Date.now()
  function tick() {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx === -1) return
    const elapsed = Date.now() - start
    toasts.value[idx].remaining = Math.max(duration - elapsed, 0)
    if (toasts.value[idx].remaining > 0) {
      requestAnimationFrame(tick)
    }
  }
  requestAnimationFrame(tick)
}

function dismiss(id: string) {
  const idx = toasts.value.findIndex(t => t.id === id)
  if (idx === -1) return
  const toast = toasts.value[idx]
  if (toast.timer) clearTimeout(toast.timer)
  // Fade out animation
  toasts.value[idx] = { ...toast, remaining: 0 }
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }, 300)
}

defineExpose({ addToast })
</script>

<style>
.toast-enter-active {
  transition: all 0.4s ease-out;
}
.toast-leave-active {
  transition: all 0.3s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100px);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(100px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>