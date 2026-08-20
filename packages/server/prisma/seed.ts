import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 开始填充种子数据...')

  const hashedPassword = await bcrypt.hash('demo123', 12)

  // Create demo users
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice',
      password: hashedPassword,
    }
  })

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob',
      password: hashedPassword,
    }
  })

  console.log('✅ 用户已创建')

  // Create a sample letter
  const futureDate = new Date()
  futureDate.setDate(futureDate.getDate() + 7)

  const letter = await prisma.letter.create({
    data: {
      title: '给未来自己的一封信',
      content: '亲爱的未来的我：\n\n当你打开这封信的时候，你正在经历怎样的生活呢？\n\n希望你还记得今天写下这些字的心情。希望你依然热爱生活，依然相信美好。\n\n愿你一切安好。\n\n—— 从过去寄来的问候',
      scheduledDate: futureDate,
      senderId: alice.id,
      receiverId: bob.id,
      receiverName: 'Bob',
      mood: '期许',
      isPublic: true,
      status: 'PENDING',
      journey: {
        create: {
          departureDate: new Date(),
          status: 'FLYING',
          pathData: {
            waypoints: [
              { x: 0, y: 50 },
              { x: 10, y: 45 },
              { x: 25, y: 40 },
              { x: 40, y: 42 },
              { x: 55, y: 38 }
            ],
            currentPosition: { x: 55, y: 38 },
            progress: 0.55
          },
          message: '🕊️ 信鸽飞过春天的田野，油菜花开得正盛'
        }
      }
    }
  })

  console.log(`✅ 示例信件已创建: "${letter.title}"`)
  console.log('🌱 种子数据填充完成')
}

main()
  .catch((e) => {
    console.error('❌ 种子数据填充失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })