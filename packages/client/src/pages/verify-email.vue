<template>
  <div class="min-h-screen bg-vintage-navy flex items-center justify-center px-4">
    <div class="text-center max-w-md">
      <div v-if="loading" class="text-vintage-cream/30">
        <div class="text-6xl mb-6 animate-float">🕊️</div>
        <p>验证中...</p>
      </div>

      <div v-else-if="success" class="animate-[fadeIn_0.5s_ease]">
        <div class="text-6xl mb-6">🎉</div>
        <h1 class="text-2xl font-handwriting text-vintage-gold mb-4">邮箱验证成功！</h1>
        <p class="text-vintage-cream/60 mb-8">你的邮箱已通过验证，现在可以正常使用所有功能了</p>
        <router-link
          to="/dashboard"
          class="inline-block px-8 py-3 bg-vintage-gold/20 border border-vintage-gold text-vintage-gold rounded-lg hover:bg-vintage-gold/30 transition-colors"
        >
          进入我的空间 →
        </router-link>
      </div>

      <div v-else class="animate-[fadeIn_0.5s_ease]">
        <div class="text-6xl mb-6">😢</div>
        <h1 class="text-2xl font-handwriting text-vintage-gold mb-4">验证失败</h1>
        <p class="text-vintage-cream/60 mb-4">{{ errorMessage }}</p>
        <p class="text-vintage-cream/40 text-sm mb-8">验证链接可能已过期，你可以重新发送验证邮件</p>
        <router-link
          to="/dashboard"
          class="inline-block px-8 py-3 border border-vintage-gold/40 text-vintage-gold rounded-lg hover:bg-vintage-gold/10 transition-colors"
        >
          返回
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'

const route = useRoute()
const loading = ref(true)
const success = ref(false)
const errorMessage = ref('验证链接无效或已过期')

onMounted(async () => {
  try {
    const token = route.params.token as string
    const { data } = await api.get(`/auth/verify-email/${token}`)
    if (data.success) {
      success.value = true
      // Update user's emailVerified status in localStorage
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          const user = JSON.parse(userStr)
          user.emailVerified = true
          localStorage.setItem('user', JSON.stringify(user))
        } catch (_) {}
      }
    } else {
      errorMessage.value = data.error || '验证失败'
    }
  } catch (err: any) {
    errorMessage.value = err.response?.data?.error || '验证链接无效或已过期'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>