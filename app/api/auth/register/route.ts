// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const schema = z.object({
  phone: z.string().min(1),
  pin: z.string().length(6).regex(/^\d+$/),
  name: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  age: z.union([z.number(), z.string()]).optional().transform(v => (v === '' || v == null ? undefined : Number(v))),
  height: z.union([z.number(), z.string()]).optional().transform(v => (v === '' || v == null ? undefined : Number(v))),
  currentWeight: z.union([z.number(), z.string()]).optional().transform(v => (v === '' || v == null ? undefined : Number(v))),
  targetWeight: z.union([z.number(), z.string()]).optional().transform(v => (v === '' || v == null ? undefined : Number(v))),
  goal: z.enum(['LOSE', 'MAINTAIN', 'GAIN']).optional(),
  activityLevel: z.enum(['SEDENTARY', 'MODERATE', 'ACTIVE']).optional(),
  foodRestrictions: z.string().optional(),
  referredByCode: z.string().optional(),
  orgCode: z.string().optional(),
})

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'JOY-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    const phone = typeof data.phone === 'string' ? data.phone.replace(/\D/g, '') : String(data.phone)
    if (phone.length < 8) {
      return NextResponse.json({ error: 'Утасны дугаар буруу' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { phone } })
    if (existing) {
      return NextResponse.json({ error: 'Энэ дугаар аль хэдийн бүртгэлтэй' }, { status: 409 })
    }

    const hashedPin = await bcrypt.hash(data.pin, 12)

    let calorieGoal = 2000
    if (data.goal === 'LOSE') calorieGoal -= 300
    if (data.goal === 'GAIN') calorieGoal += 300
    if (data.activityLevel === 'ACTIVE') calorieGoal += 200
    if (data.activityLevel === 'SEDENTARY') calorieGoal -= 100

    const now = new Date()
    const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const userData: Record<string, unknown> = {
      phone,
      pin: hashedPin,
      calorieGoal,
      trialStartedAt: now,
      trialEndsAt,
      subscriptionStatus: 'TRIAL',
      wallet: { create: { balance: 0 } },
    }
    if (data.name && String(data.name).trim()) userData.name = String(data.name).trim()
    if (data.gender) userData.gender = data.gender
    if (data.age != null && !isNaN(data.age) && data.age >= 10 && data.age <= 100) userData.age = Math.round(data.age)
    if (data.height != null && !isNaN(data.height) && data.height >= 100 && data.height <= 250) userData.height = Number(data.height)
    if (data.currentWeight != null && !isNaN(data.currentWeight) && data.currentWeight >= 30 && data.currentWeight <= 200) userData.currentWeight = Number(data.currentWeight)
    if (data.targetWeight != null && !isNaN(data.targetWeight) && data.targetWeight >= 30 && data.targetWeight <= 200) userData.targetWeight = Number(data.targetWeight)
    if (data.goal) userData.goal = data.goal
    if (data.activityLevel) userData.activityLevel = data.activityLevel
    if (data.foodRestrictions) userData.foodRestrictions = data.foodRestrictions

    // Generate a unique referral code
    let referralCode = generateReferralCode()
    for (let attempt = 0; attempt < 10; attempt++) {
      const exists = await prisma.user.findUnique({ where: { referralCode } })
      if (!exists) break
      referralCode = generateReferralCode()
    }
    userData.referralCode = referralCode

    if (data.referredByCode) {
      userData.referredByCode = data.referredByCode.trim().toUpperCase()
    }

    // Organization code (B2B)
    if (data.orgCode) {
      const orgCodeNorm = data.orgCode.trim().toUpperCase()
      const org = await prisma.organization.findFirst({ where: { code: orgCodeNorm, isActive: true } })
      if (org) {
        userData.orgId = org.id
      }
    }

    const user = await prisma.user.create({
      data: userData as any,
      select: { id: true, phone: true, name: true },
    })

    // If referred by someone, create Referral record
    if (data.referredByCode) {
      const code = data.referredByCode.trim().toUpperCase()
      const referrer = await prisma.user.findFirst({ where: { referralCode: code } })
      if (referrer) {
        await prisma.referral.create({
          data: {
            code,
            referrerId: referrer.id,
            referredId: user.id,
            status: 'PENDING',
          },
        })
      }
    }

    return NextResponse.json(user, { status: 201 })
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors.map((e: any) => e.message).join(', ') }, { status: 400 })
    }
    console.error('Register error:', err)
    // Prisma/DB connection errors
    const code = err?.code
    if (code === 'P1000' || code === 'P1001' || code === 'P1017') {
      return NextResponse.json(
        { error: 'Өгөгдлийн сан холбогдоогүй байна. .env дахь DATABASE_URL болон PostgreSQL-ийг шалгана уу.' },
        { status: 503 }
      )
    }
    if (code === 'P2002') {
      return NextResponse.json({ error: 'Энэ дугаар аль хэдийн бүртгэлтэй' }, { status: 409 })
    }
    const msg = err?.message || err?.meta?.cause || 'Server error'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
