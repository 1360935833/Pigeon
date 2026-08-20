import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  name: z.string().min(1, '请输入用户名').max(50, '用户名最多50个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码最多100个字符')
})

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码')
})

export const createLetterSchema = z.object({
  title: z.string().min(1, '请输入信件标题').max(100, '标题最多100个字符'),
  content: z.string().min(1, '请输入信件内容').max(10000, '内容最多10000个字符'),
  scheduledDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: '请输入有效的日期时间'
  }),
  receiverEmail: z.string().email('请输入有效的邮箱地址').optional().or(z.literal('')),
  receiverName: z.string().max(50, '收件人姓名最多50个字符').optional().or(z.literal('')),
  mood: z.string().optional().or(z.literal('')),
  isPublic: z.boolean().optional(),
  unlockKey: z.string().optional().or(z.literal(''))
})

export const updateProfileSchema = z.object({
  name: z.string().min(1, '请输入用户名').max(50, '用户名最多50个字符').optional(),
  avatar: z.string().url('请输入有效的图片地址').optional().or(z.literal(''))
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, '请输入刷新令牌')
})