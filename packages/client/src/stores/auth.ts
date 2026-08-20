import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import { connectSocket, disconnectSocket } from '@/services/socket'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<any>(null)
  const token = ref<string | null>(localStorage.getItem('accessToken'))
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  async function init() {
    if (token.value) {
      try {
        const { data } = await api.get('/auth/me')
        user.value = data.data
        // Connect WebSocket with stored token
        connectSocket(token.value)
      } catch {
        token.value = null
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      }
    }
  }

  async function register(email: string, name: string, password: string) {
    loading.value = true
    try {
      const { data } = await api.post('/auth/register', { email, name, password })
      user.value = data.data.user
      token.value = data.data.accessToken
      localStorage.setItem('accessToken', data.data.accessToken)
      localStorage.setItem('refreshToken', data.data.refreshToken)
      // Connect WebSocket
      connectSocket(data.data.accessToken)
      return data
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const { data } = await api.post('/auth/login', { email, password })
      user.value = data.data.user
      token.value = data.data.accessToken
      localStorage.setItem('accessToken', data.data.accessToken)
      localStorage.setItem('refreshToken', data.data.refreshToken)
      // Connect WebSocket
      connectSocket(data.data.accessToken)
      return data
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    disconnectSocket()
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    init,
    register,
    login,
    logout
  }
})