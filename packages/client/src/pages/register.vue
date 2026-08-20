<template>
  <div class="min-h-screen flex items-center justify-center px-4 bg-vintage-navy">
    <div class="w-full max-w-md">
      <router-link to="/" class="text-vintage-gold/60 hover:text-vintage-gold flex items-center gap-2 mb-8 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        返回首页
      </router-link>

      <div class="text-center mb-8">
        <h1 class="text-3xl font-handwriting text-vintage-gold">注册</h1>
        <p class="text-vintage-cream/50 mt-2 text-sm">开始你的第一封时空信</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-5">
        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">昵称</label>
          <input
            v-model="name"
            type="text"
            required
            placeholder="你的名字"
            class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                   text-vintage-cream placeholder-vintage-cream/30
                   focus:outline-none focus:border-vintage-gold/50 transition-colors"
          />
        </div>

        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">邮箱</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="your@email.com"
            class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                   text-vintage-cream placeholder-vintage-cream/30
                   focus:outline-none focus:border-vintage-gold/50 transition-colors"
          />
        </div>

        <div>
          <label class="block text-sm text-vintage-cream/70 mb-2">密码</label>
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            placeholder="至少6位密码"
            class="w-full px-4 py-3 bg-vintage-dark/50 border border-vintage-gold/20 rounded-lg
                   text-vintage-cream placeholder-vintage-cream/30
                   focus:outline-none focus:border-vintage-gold/50 transition-colors"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-vintage-gold/20 border border-vintage-gold text-vintage-gold rounded-lg
                 hover:bg-vintage-gold/30 transition-all duration-300 font-serif tracking-wider
                 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ loading ? '注册中...' : '注 册' }}
        </button>

        <p v-if="error" class="text-red-400/80 text-sm text-center">{{ error }}</p>
      </form>

      <p class="text-center mt-6 text-vintage-cream/40 text-sm">
        已有账号？
        <router-link to="/login" class="text-vintage-gold hover:text-vintage-gold/80">登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleRegister() {
  error.value = ''
  loading.value = true
  try {
    await authStore.register(email.value, name.value, password.value)
    router.push('/dashboard')
  } catch (err: any) {
    error.value = err.response?.data?.error || '注册失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>