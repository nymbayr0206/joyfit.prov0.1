import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST() {
  try {
    const session = await requireAuth()
    const userId = session.user.id

    const now = new Date()
    const subscriptionEndsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    // Activate subscription
    await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: "ACTIVE",
        subscriptionEndsAt,
      },
    })

    // Referral bonus: if this user was referred and has a PENDING referral, pay out bonuses
    processReferralBonus(userId)

    // Always delete existing meal plan and generate a fresh 30-day plan for paid users
    generateMealPlanInBackground(userId)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

/**
 * Calls the meal-plan generation API for the given user.
 * Runs asynchronously — errors are swallowed so they don't affect the payment response.
 * Always generates a 30-day plan for newly activated (ACTIVE) users.
 */
async function generateMealPlanInBackground(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { goal: true, calorieGoal: true, foodRestrictions: true },
    })

    if (!user) return

    const goal = user.goal || "MAINTAIN"
    const calorieGoal = user.calorieGoal || 2100
    const foodRestrictions = user.foodRestrictions || ""
    const PLAN_DAYS = 30

    const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY

    type MealType = "BREAKFAST" | "SNACK" | "LUNCH" | "DINNER"
    type MealInput = {
      day: number
      mealType: MealType
      name: string
      emoji: string
      calories: number
      protein: number
      carbs: number
      fat: number
    }

    let meals: MealInput[] = []

    if (ANTHROPIC_API_KEY) {
      try {
        const prompt = `Та Монгол хоолны мэргэжлийн тэжээлзүйч. Хэрэглэгчийн мэдээлэл:
- Зорилго: ${goal === "LOSE" ? "жин хасах" : goal === "GAIN" ? "масс нэмэх" : "эрүүл байх"}
- Өдрийн калорийн норм: ${calorieGoal} ккал
- Хоолны хязгаарлалт: ${foodRestrictions || "байхгүй"}

30 хоногийн хоолны төлөвлөгөө гарга. Зөвхөн JSON форматаар хариул:
{"days":[{"day":1,"meals":[{"mealType":"BREAKFAST","name":"...","emoji":"...","calories":0,"protein":0,"carbs":0,"fat":0},...]},...]}
mealType нь BREAKFAST, SNACK, LUNCH, DINNER байна. Монгол хоол голлуул. 1-р өдрөөс 30-р өдөр хүртэл бүгдийг оруул.`

        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 16000,
            messages: [{ role: "user", content: prompt }],
          }),
        })

        if (response.ok) {
          const data = await response.json()
          const content = data.content?.[0]?.text || ""
          const match = content.match(/\{[\s\S]*\}/)
          if (match) {
            const parsed = JSON.parse(match[0])
            if (parsed.days?.length >= PLAN_DAYS) {
              for (const day of parsed.days) {
                for (const meal of day.meals) {
                  meals.push({ day: day.day - 1, ...meal })
                }
              }
            }
          }
        }
      } catch {
        meals = []
      }
    }

    // Fallback template if Claude didn't return enough meals (30 days * 4 meals = 120)
    if (meals.length < PLAN_DAYS * 4) {
      const MEAL_TYPES: MealType[] = ["BREAKFAST", "SNACK", "LUNCH", "DINNER"]
      const templates: Record<string, MealInput[]> = {
        LOSE: [
          { day: 0, mealType: "BREAKFAST", name: "Овьёосны будаа, гадил", emoji: "🥣", calories: 350, protein: 12, carbs: 55, fat: 7 },
          { day: 0, mealType: "SNACK", name: "Алим, самар", emoji: "🍎", calories: 200, protein: 5, carbs: 25, fat: 9 },
          { day: 0, mealType: "LUNCH", name: "Тахианы цээж, будаа", emoji: "🍗", calories: 480, protein: 42, carbs: 55, fat: 9 },
          { day: 0, mealType: "DINNER", name: "Загас, байцаа", emoji: "🐟", calories: 420, protein: 38, carbs: 28, fat: 14 },
        ],
        MAINTAIN: [
          { day: 0, mealType: "BREAKFAST", name: "Тахианы өндөг, будаа", emoji: "🍳", calories: 420, protein: 20, carbs: 48, fat: 12 },
          { day: 0, mealType: "SNACK", name: "Жимс, самар", emoji: "🫐", calories: 250, protein: 15, carbs: 22, fat: 10 },
          { day: 0, mealType: "LUNCH", name: "Ногоон салат, талх", emoji: "🥗", calories: 520, protein: 22, carbs: 65, fat: 14 },
          { day: 0, mealType: "DINNER", name: "Тахиа, ногоо", emoji: "🫘", calories: 560, protein: 45, carbs: 58, fat: 12 },
        ],
        GAIN: [
          { day: 0, mealType: "BREAKFAST", name: "Протейн шейк, банана", emoji: "🥛", calories: 580, protein: 35, carbs: 65, fat: 16 },
          { day: 0, mealType: "SNACK", name: "Авокадо, самар", emoji: "🥑", calories: 380, protein: 8, carbs: 18, fat: 28 },
          { day: 0, mealType: "LUNCH", name: "Гурилан хоол, мах", emoji: "🍜", calories: 720, protein: 48, carbs: 82, fat: 18 },
          { day: 0, mealType: "DINNER", name: "Загас, будаа", emoji: "🐟", calories: 680, protein: 52, carbs: 72, fat: 16 },
        ],
      }
      const base = templates[goal] || templates.MAINTAIN
      meals = Array.from({ length: PLAN_DAYS }, (_, i) =>
        base.map(m => ({ ...m, day: i, mealType: m.mealType as MealType }))
      ).flat()
    }

    // Delete ALL existing future meals (so 7-day trial plan is fully replaced)
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    await prisma.meal.deleteMany({ where: { userId, date: { gte: startOfToday } } })

    // Insert new 30-day meals
    const startOfTodayDate = new Date()
    startOfTodayDate.setHours(6, 0, 0, 0)
    const MEAL_HOUR: Record<string, number> = { BREAKFAST: 8, SNACK: 11, LUNCH: 13, DINNER: 19 }

    await prisma.meal.createMany({
      data: meals.map(m => {
        const date = new Date(startOfTodayDate)
        date.setDate(date.getDate() + m.day)
        date.setHours(MEAL_HOUR[m.mealType] ?? 12, 0, 0, 0)
        return {
          userId,
          mealType: m.mealType,
          name: m.name,
          emoji: m.emoji,
          calories: m.calories,
          protein: m.protein,
          carbs: m.carbs,
          fat: m.fat,
          date,
          dayNumber: m.day + 1,
          completed: false,
        }
      }),
    })
  } catch {
    // Swallow — background task, non-critical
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

      // +10,000₮ to referrer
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

      // +5,000₮ to referred user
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
    // Non-critical — don't block payment
  }
}
