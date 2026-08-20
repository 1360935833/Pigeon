import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null
let listeners: Map<string, Set<(...args: any[]) => void>> = new Map()

export function connectSocket(token: string) {
  // Disconnect existing connection
  if (socket?.connected) {
    socket.disconnect()
  }

  const serverUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'

  socket = io(serverUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000
  })

  socket.on('connect', () => {
    console.log('🟢 WebSocket 已连接')
  })

  socket.on('disconnect', (reason) => {
    console.log('🔴 WebSocket 已断开:', reason)
  })

  socket.on('connect_error', (error) => {
    console.error('❌ WebSocket 连接失败:', error.message)
  })

  // Re-register all event listeners on reconnect
  socket.on('connect', () => {
    listeners.forEach((callbacks, event) => {
      callbacks.forEach(cb => {
        socket?.on(event, cb)
      })
    })
  })
}

export function disconnectSocket() {
  if (socket) {
    listeners.clear()
    socket.disconnect()
    socket = null
    console.log('🔌 WebSocket 已断开连接')
  }
}

export function onSocketEvent(event: string, callback: (...args: any[]) => void) {
  if (!listeners.has(event)) {
    listeners.set(event, new Set())
  }
  listeners.get(event)!.add(callback)

  if (socket) {
    socket.on(event, callback)
  }

  // Return cleanup function
  return () => {
    listeners.get(event)?.delete(callback)
    socket?.off(event, callback)
  }
}

export function getSocket() {
  return socket
}