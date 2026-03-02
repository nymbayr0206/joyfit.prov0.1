// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user (phone: 95909912, PIN: 123123)
  const adminPin = await bcrypt.hash('123123', 12)
  const admin = await prisma.user.upsert({
    where: { phone: '95909912' },
    update: { pin: adminPin, role: 'ADMIN' },
    create: {
      phone: '95909912',
      name: 'Admin',
      pin: adminPin,
      role: 'ADMIN',
      wallet: { create: { balance: 0 } },
    },
  })
  console.log('✅ Admin created:', admin.phone, '(PIN: 123123)')

  // Create test user
  const userPin = await bcrypt.hash('111111', 12)
  const user = await prisma.user.upsert({
    where: { phone: '99112233' },
    update: {},
    create: {
      phone: '99112233',
      name: 'Болд',
      pin: userPin,
      role: 'USER',
      gender: 'MALE',
      age: 28,
      height: 175,
      currentWeight: 80,
      targetWeight: 72,
      goal: 'LOSE',
      activityLevel: 'MODERATE',
      calorieGoal: 2100,
      wallet: {
        create: { balance: 35000 },
      },
    },
  })
  console.log('✅ Test user created:', user.phone)

  // Seed badges
  const badges = [
    { key: 'first_login', name: 'Эхлэл', description: 'Анхны нэвтрэлт', emoji: '🌱', reward: 0, condition: 'first_login' },
    { key: 'streak_7', name: '7 өдрийн streak', description: '7 өдөр дараалан', emoji: '🔥', reward: 5000, condition: 'streak_7' },
    { key: 'streak_14', name: '14 өдрийн streak', description: '14 өдөр дараалан', emoji: '🚀', reward: 10000, condition: 'streak_14' },
    { key: 'streak_30', name: '30 өдрийн streak', description: '30 өдөр дараалан', emoji: '👑', reward: 20000, condition: 'streak_30' },
    { key: 'weight_loss_0.5', name: '0.5 кг хасав', description: '0.5 кг жин хасагдлаа', emoji: '⚖️', reward: 5000, condition: 'weight_loss_0.5' },
    { key: 'weight_loss_1', name: '1 кг хасав', description: '1 кг жин хасагдлаа', emoji: '💪', reward: 10000, condition: 'weight_loss_1' },
    { key: 'weight_loss_5', name: '5 кг хасав', description: '5 кг жин хасагдлаа', emoji: '🏆', reward: 50000, condition: 'weight_loss_5' },
    { key: 'water_7days', name: 'Ус уугч', description: '7 өдөр 8 аяга ус', emoji: '💧', reward: 5000, condition: 'water_7days' },
    { key: 'daily_dozen_complete', name: 'Daily Dozen', description: 'Daily Dozen бүрэн гүйцэтгэлт', emoji: '🌿', reward: 3000, condition: 'daily_dozen_complete' },
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { key: badge.key },
      update: {},
      create: badge,
    })
  }
  console.log('✅ Badges seeded')

  // Seed some wallet transactions for test user
  await prisma.walletTransaction.createMany({
    data: [
      { userId: user.id, type: 'BADGE_REWARD', amount: 5000, description: '🔥 7 өдрийн streak badge', status: 'COMPLETED' },
      { userId: user.id, type: 'BADGE_REWARD', amount: 5000, description: '⚖️ 0.5 кг хасав badge', status: 'COMPLETED' },
      { userId: user.id, type: 'CASHBACK', amount: 10000, description: '💰 Сарын cashback', status: 'COMPLETED' },
      { userId: user.id, type: 'WITHDRAWAL', amount: -15000, description: '💸 Мөнгө татсан · Хаан банк', status: 'COMPLETED' },
    ],
    skipDuplicates: true,
  })
  console.log('✅ Wallet transactions seeded')

  console.log('\n🎉 Seed complete!')
  console.log('Admin login: Phone 95909912, PIN 123123')
  console.log('Test user: Phone 99112233, PIN 111111')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
