import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'

export const useLettersStore = defineStore('letters', () => {
  const letters = ref<any[]>([])
  const incomingCount = ref(0)
  const currentLetter = ref<any>(null)
  const journeys = ref<any[]>([])
  const loading = ref(false)

  async function fetchLetters(filter?: string) {
    loading.value = true
    try {
      const params = filter ? { filter } : {}
      const { data } = await api.get('/letters', { params })
      letters.value = data.data.letters || data.data
      incomingCount.value = data.data.incomingCount || 0
    } finally {
      loading.value = false
    }
  }

  async function fetchLetter(id: string) {
    loading.value = true
    try {
      const { data } = await api.get(`/letters/${id}`)
      currentLetter.value = data.data
      return data.data
    } finally {
      loading.value = false
    }
  }

  async function createLetter(letterData: {
    title: string
    content: string
    scheduledDate: string
    receiverEmail?: string
    receiverName?: string
    mood?: string
    isPublic?: boolean
  }) {
    loading.value = true
    try {
      const { data } = await api.post('/letters', letterData)
      letters.value.unshift(data.data)
      return data
    } finally {
      loading.value = false
    }
  }

  async function deleteLetter(id: string) {
    await api.delete(`/letters/${id}`)
    letters.value = letters.value.filter(l => l.id !== id)
  }

  async function fetchJourneys() {
    loading.value = true
    try {
      const { data } = await api.get('/journeys')
      journeys.value = data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchJourney(id: string) {
    loading.value = true
    try {
      const { data } = await api.get(`/journeys/${id}`)
      return data.data
    } finally {
      loading.value = false
    }
  }

  async function unlockLetter(key: string) {
    loading.value = true
    try {
      const { data } = await api.get(`/letters/unlock/${key}`)
      currentLetter.value = data.data
      return data.data
    } finally {
      loading.value = false
    }
  }

  async function getRandomPublicLetter() {
    const { data } = await api.get('/letters/random')
    return data.data
  }

  async function fetchSentLetters(filter?: string) {
    loading.value = true
    try {
      const params = filter ? { filter } : {}
      const { data } = await api.get('/letters/sent', { params })
      letters.value = data.data
      return data.data
    } finally {
      loading.value = false
    }
  }

  async function fetchInboxLetters(filter?: string) {
    loading.value = true
    try {
      const params = filter ? { filter } : {}
      const { data } = await api.get('/letters/inbox', { params })
      return data.data
    } finally {
      loading.value = false
    }
  }

  return {
    letters,
    incomingCount,
    currentLetter,
    journeys,
    loading,
    fetchLetters,
    fetchLetter,
    createLetter,
    deleteLetter,
    fetchJourneys,
    fetchJourney,
    unlockLetter,
    getRandomPublicLetter,
    fetchSentLetters,
    fetchInboxLetters
  }
})