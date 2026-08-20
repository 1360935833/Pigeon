<template>
  <div class="min-h-screen flex items-center justify-center px-4 bg-vintage-navy">
    <div class="w-full max-w-md">
      <!-- Back link -->
      <router-link to="/" class="text-vintage-gold/60 hover:text-vintage-gold flex items-center gap-2 mb-8 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        返回首页
      </router-link>

      <div class="text-center mb-8">
        <h1 class="text-3xl font-handwriting text-vintage-gold">登录</h1>
        <p class="text-vintage-cream/50 mt-2 text-sm">欢迎回到时空信鸽</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5">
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
            placeholder="输入密码"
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
          {{ loading ? '登录中...' : '登 录' }}
        </button>

        <p v-if="error" class="text-red-400/80 text-sm text-center">{{ error }}</p>
      </form>

      <p class="text-center mt-6 text-vintage-cream/40 text-sm">
        还没有账号？
        <router-link to="/register" class="text-vintage-gold hover:text-vintage-gold/80">注册</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await authStore.login(email.value, password.value)
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.push(redirect)
  } catch (err: any) {
    error.value = err.response?.data?.error || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>