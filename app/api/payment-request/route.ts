import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import type { MealType } from "@prisma/client"

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const EXT = [".jpg", ".jpeg", ".png", ".webp"]

function buildSevenDayTemplate(goal: string): { day: number; mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[] {
  const templates: Record<string, { mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[]> = {
    LOSE: [
      { mealType: "BREAKFAST", name: "Овьёосны будаа, гадил, маалингын үр", emoji: "🥣", calories: 350, protein: 12, carbs: 55, fat: 7 },
      { mealType: "SNACK", name: "Алим, самар, чацаргана", emoji: "🍎", calories: 200, protein: 5, carbs: 25, fat: 9 },
      { mealType: "LUNCH", name: "Тахианы цээж, хар буурцаг, будаа", emoji: "🍗", calories: 480, protein: 42, carbs: 55, fat: 9 },
      { mealType: "DINNER", name: "Загас, байцаа, улаан лооль", emoji: "🐟", calories: 420, protein: 38, carbs: 28, fat: 14 },
    ],
    MAINTAIN: [
      { mealType: "BREAKFAST", name: "Тахианы өндөг, цагаан будаа, ногоо", emoji: "🍳", calories: 420, protein: 20, carbs: 48, fat: 12 },
      { mealType: "SNACK", name: "Жимс, самар, протейн", emoji: "🫐", calories: 250, protein: 15, carbs: 22, fat: 10 },
      { mealType: "LUNCH", name: "Буурцагтай ногоон салат, талх", emoji: "🥗", calories: 520, protein: 22, carbs: 65, fat: 14 },
      { mealType: "DINNER", name: "Тахиа, хар буурцаг, ногоо", emoji: "🫘", calories: 560, protein: 45, carbs: 58, fat: 12 },
    ],
    GAIN: [
      { mealType: "BREAKFAST", name: "Протейн шейк, банана, самар", emoji: "🥛", calories: 580, protein: 35, carbs: 65, fat: 16 },
      { mealType: "SNACK", name: "Самар, олив, авокадо", emoji: "🥑", calories: 380, protein: 8, carbs: 18, fat: 28 },
      { mealType: "LUNCH", name: "Гурилан хоол, шарсан мах", emoji: "🍜", calories: 720, protein: 48, carbs: 82, fat: 18 },
      { mealType: "DINNER", name: "Загас, чанасан байцаа, будаа", emoji: "🐟", calories: 680, protein: 52, carbs: 72, fat: 16 },
    ],
  }
  const base = templates[goal] || templates.LOSE
  const meals: { day: number; mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[] = []
  for (let day = 0; day < 7; day++) {
    for (const m of base) {
      const variance = (day % 3 - 1) * 20
      meals.push({ ...m, day, calories: m.calories + variance })
    }
  }
  return meals
}

/** Generate 7-day meal plan for user and save with provisional flag. */
async function generateProvisionalSevenDayPlan(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { goal: true },
  })
  const goal = user?.goal || "LOSE"
  const mealsToCreate = buildSevenDayTemplate(goal)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const mealPlan = await prisma.mealPlan.create({
    data: {
      userId,
      week: 1,
      startDate: today,
      endDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000),
    },
  })

  const dbMeals = mealsToCreate.map(m => {
    const date = new Date(today)
    date.setDate(date.getDate() + m.day)
    date.setHours(0, 0, 0, 0)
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
      provisional: true,
    }
  })

  await prisma.meal.deleteMany({
    where: { userId, date: { gte: today }, completed: false },
  })
  await prisma.meal.createMany({ data: dbMeals })
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userId = session.user.id

    const formData = await req.formData()
    const screenshot = formData.get("screenshot") as File | null

    if (!screenshot || screenshot.size === 0) {
      return NextResponse.json(
        { error: "Гүйлгээний баримт (зураг) заавал оруулна уу." },
        { status: 400 }
      )
    }

    const type = (screenshot.type || "").toLowerCase()
    const name = (screenshot.name || "").toLowerCase()
    const hasType = ALLOWED_TYPES.some(t => type === t) || EXT.some(ext => name.endsWith(ext))
    if (!hasType) {
      return NextResponse.json(
        { error: "Зөвхөн JPG, PNG эсвэл WEBP зураг оруулна уу." },
        { status: 400 }
      )
    }

    // Rate limit: max 1 payment_request per 24 hours per user
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const recentCount = await prisma.paymentRequest.count({
      where: { userId, createdAt: { gte: oneDayAgo } },
    })
    if (recentCount >= 1) {
      return NextResponse.json(
        { error: "24 цагийн дотор дахин илгээж болохгүй. Дараа оролдоно уу." },
        { status: 429 }
      )
    }

    // Only one PENDING at a time per user
    const pending = await prisma.paymentRequest.findFirst({
      where: { userId, status: "PENDING" },
    })
    if (pending) {
      return NextResponse.json(
        { error: "Таны өмнөх хүсэлт шалгагдаж байна. Хүлээнэ үү." },
        { status: 400 }
      )
    }

    // User must not already be TRIAL_PENDING (e.g. from another request) — we already checked no PENDING above, so we're good

    const uploadDir = path.join(process.cwd(), "public", "uploads", "payments")
    await mkdir(uploadDir, { recursive: true })
    const bytes = await screenshot.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const ext = path.extname(screenshot.name) || ".jpg"
    const filename = `${userId}-${Date.now()}${ext}`
    await writeFile(path.join(uploadDir, filename), buffer)
    const screenshotUrl = `/uploads/payments/${filename}`

    const ipOrFingerprint = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined

    await prisma.$transaction(async tx => {
      const pr = await tx.paymentRequest.create({
        data: {
          userId,
          amountMnt: 89000,
          bankName: "Khaan Bank",
          accountNumber: "5990489788",
          accountName: "Damdindoo Nymbayar",
          screenshotUrl,
          status: "PENDING",
          ipOrFingerprint,
        },
      })

      await tx.user.update({
        where: { id: userId },
        data: { subscriptionStatus: "TRIAL_PENDING" },
      })

      // Generate 7-day provisional meal plan (outside tx to avoid long lock; run after commit)
      return pr
    })

    await generateProvisionalSevenDayPlan(userId)

    return NextResponse.json({ success: true, message: "Шалгаж байна (≤30 мин)" })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
