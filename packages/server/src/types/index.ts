export interface JwtPayload {
  userId: string
  email: string
}

export interface AuthRequest {
  userId: string
  email: string
}

export interface RegisterInput {
  email: string
  name: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface CreateLetterInput {
  title: string
  content: string
  scheduledDate: string
  receiverEmail?: string
  receiverName?: string
  mood?: string
  isPublic?: boolean
  unlockKey?: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}