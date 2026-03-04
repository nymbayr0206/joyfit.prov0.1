import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import type { MealType } from "@prisma/client"

const MEAL_TYPES: MealType[] = ["BREAKFAST", "SNACK", "LUNCH", "DINNER"]

function buildTemplateForDays(goal: string, dayOffsetStart: number, dayCount: number): { day: number; mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[] {
  const templates: Record<string, { mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[]> = {
    LOSE: [
      { mealType: "BREAKFAST", name: "Овьёосны будаа, гадил", emoji: "🥣", calories: 350, protein: 12, carbs: 55, fat: 7 },
      { mealType: "SNACK", name: "Алим, самар", emoji: "🍎", calories: 200, protein: 5, carbs: 25, fat: 9 },
      { mealType: "LUNCH", name: "Тахианы цээж, будаа", emoji: "🍗", calories: 480, protein: 42, carbs: 55, fat: 9 },
      { mealType: "DINNER", name: "Загас, байцаа", emoji: "🐟", calories: 420, protein: 38, carbs: 28, fat: 14 },
    ],
    MAINTAIN: [
      { mealType: "BREAKFAST", name: "Тахианы өндөг, будаа", emoji: "🍳", calories: 420, protein: 20, carbs: 48, fat: 12 },
      { mealType: "SNACK", name: "Жимс, самар", emoji: "🫐", calories: 250, protein: 15, carbs: 22, fat: 10 },
      { mealType: "LUNCH", name: "Ногоон салат, талх", emoji: "🥗", calories: 520, protein: 22, carbs: 65, fat: 14 },
      { mealType: "DINNER", name: "Тахиа, ногоо", emoji: "🫘", calories: 560, protein: 45, carbs: 58, fat: 12 },
    ],
    GAIN: [
      { mealType: "BREAKFAST", name: "Протейн шейк, банана", emoji: "🥛", calories: 580, protein: 35, carbs: 65, fat: 16 },
      { mealType: "SNACK", name: "Авокадо, самар", emoji: "🥑", calories: 380, protein: 8, carbs: 18, fat: 28 },
      { mealType: "LUNCH", name: "Гурилан хоол, мах", emoji: "🍜", calories: 720, protein: 48, carbs: 82, fat: 18 },
      { mealType: "DINNER", name: "Загас, будаа", emoji: "🐟", calories: 680, protein: 52, carbs: 72, fat: 16 },
    ],
  }
  const base = templates[goal] || templates.MAINTAIN
  const meals: { day: number; mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[] = []
  for (let i = 0; i < dayCount; i++) {
    const day = dayOffsetStart + i
    for (const m of base) {
      const variance = (day % 3 - 1) * 20
      meals.push({ ...m, day, calories: m.calories + variance })
    }
  }
  return meals
}

/** Generate meals for days 8–30 (23 days), no provisional. */
async function generateDays8To30(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { goal: true },
  })
  const goal = user?.goal || "LOSE"
  const mealsToCreate = buildTemplateForDays(goal, 7, 23)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const startDateDay8 = new Date(today)
  startDateDay8.setDate(startDateDay8.getDate() + 7)

  const mealPlan = await prisma.mealPlan.create({
    data: {
      userId,
      week: 2,
      startDate: startDateDay8,
      endDate: new Date(startDateDay8.getTime() + 22 * 24 * 60 * 60 * 1000),
    },
  })

  const MEAL_HOUR: Record<string, number> = { BREAKFAST: 8, SNACK: 11, LUNCH: 13, DINNER: 19 }
  const dbMeals = mealsToCreate.map(m => {
    const date = new Date(today)
    date.setDate(date.getDate() + m.day)
    date.setHours(MEAL_HOUR[m.mealType] ?? 12, 0, 0, 0)
    return {
      userId,
      planId: mealPlan.id,
      date,
      mealType: m.mealType,
      name: m.name,
      emoji: m.emoji || "🍽️",
      calories: m.calories,
      protein: m.protein,
      carbs: m.carbs,
      fat: m.fat,
      provisional: false,
    }
  })

  await prisma.meal.createMany({ data: dbMeals })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const pr = await prisma.paymentRequest.findUnique({ where: { id }, include: { user: true } })
    if (!pr || pr.status !== "PENDING") {
      return NextResponse.json({ error: "Хүсэлт олдсонгүй эсвэл аль хэдийн боловсруулагдсан" }, { status: 400 })
    }

    const now = new Date()
    const subscriptionEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    await prisma.$transaction([
      prisma.paymentRequest.update({
        where: { id },
        data: { status: "APPROVED", reviewedAt: now, reviewedByAdminId: session.user.id },
      }),
      prisma.user.update({
        where: { id: pr.userId },
        data: { subscriptionStatus: "ACTIVE", subscriptionEndsAt },
      }),
      prisma.meal.updateMany({
        where: { userId: pr.userId, provisional: true },
        data: { provisional: false },
      }),
    ])

    await generateDays8To30(pr.userId)

    // Referral bonus
    processReferralBonus(pr.userId)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}

async function processReferralBonus(referredUserId: string) {
  try {
    const referral = await prisma.referral.findFirst({
      where: { referredId: referredUserId, status: "PENDING" },
    })
    if (!referral) return

    const now = new Date()

    await prisma.$transaction(async (tx) => {
      await tx.referral.update({
        where: { id: referral.id },
        data: { status: "COMPLETED", bonusPaid: true, paidAt: now },
      })

      await tx.wallet.upsert({
        where: { userId: referral.referrerId },
        create: { userId: referral.referrerId, balance: 10000 },
        update: { balance: { increment: 10000 } },
      })
      await tx.walletTransaction.create({
        data: {
          userId: referral.referrerId,
          type: "REFERRAL_BONUS",
          amount: 10000,
          description: "Найзаа урьсны урамшуулал",
          status: "COMPLETED",
        },
      })

      await tx.wallet.upsert({
        where: { userId: referredUserId },
        create: { userId: referredUserId, balance: 5000 },
        update: { balance: { increment: 5000 } },
      })
      await tx.walletTransaction.create({
        data: {
          userId: referredUserId,
          type: "REFERRAL_BONUS",
          amount: 5000,
          description: "Урилгаар нэгдсэний урамшуулал",
          status: "COMPLETED",
        },
      })
    })
  } catch {
    // Non-critical
  }
}
