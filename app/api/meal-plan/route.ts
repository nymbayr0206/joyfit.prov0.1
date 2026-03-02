import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import type { MealType } from "@prisma/client"

const MEAL_TYPES: MealType[] = ["BREAKFAST", "SNACK", "LUNCH", "DINNER"]

type MealInput = { day: number; mealType: MealType; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }

function buildTemplate(goal: string): MealInput[] {
  const templates: Record<string, MealInput[]> = {
    LOSE: [
      { day: 0, mealType: "BREAKFAST", name: "Овьёосны будаа, гадил, маалингын үр", emoji: "🥣", calories: 350, protein: 12, carbs: 55, fat: 7 },
      { day: 0, mealType: "SNACK", name: "Алим, самар, чацаргана", emoji: "🍎", calories: 200, protein: 5, carbs: 25, fat: 9 },
      { day: 0, mealType: "LUNCH", name: "Тахианы цээж, хар буурцаг, будаа", emoji: "🍗", calories: 480, protein: 42, carbs: 55, fat: 9 },
      { day: 0, mealType: "DINNER", name: "Загас, байцаа, улаан лооль", emoji: "🥩", calories: 420, protein: 38, carbs: 28, fat: 14 },
    ],
    MAINTAIN: [
      { day: 0, mealType: "BREAKFAST", name: "Тахианы өндөг, цагаан будаа, ногоо", emoji: "🍳", calories: 420, protein: 20, carbs: 48, fat: 12 },
      { day: 0, mealType: "SNACK", name: "Жимс, самар, протейн", emoji: "🫐", calories: 250, protein: 15, carbs: 22, fat: 10 },
      { day: 0, mealType: "LUNCH", name: "Буурцагтай ногоон салат, талх", emoji: "🥗", calories: 520, protein: 22, carbs: 65, fat: 14 },
      { day: 0, mealType: "DINNER", name: "Тахиа, хар буурцаг, ногоо", emoji: "🫘", calories: 560, protein: 45, carbs: 58, fat: 12 },
    ],
    GAIN: [
      { day: 0, mealType: "BREAKFAST", name: "Протейн шейк, банана, самар", emoji: "🥛", calories: 580, protein: 35, carbs: 65, fat: 16 },
      { day: 0, mealType: "SNACK", name: "Самар, олив, авокадо", emoji: "🥑", calories: 380, protein: 8, carbs: 18, fat: 28 },
      { day: 0, mealType: "LUNCH", name: "Гурилан хоол, шарсан мах", emoji: "🍜", calories: 720, protein: 48, carbs: 82, fat: 18 },
      { day: 0, mealType: "DINNER", name: "Загас, чанасан байцаа, будаа", emoji: "🐟", calories: 680, protein: 52, carbs: 72, fat: 16 },
    ],
  }
  const base = templates[goal] || templates.LOSE
  const meals: MealInput[] = []
  for (let day = 0; day < 7; day++) {
    for (const m of base) {
      meals.push({ ...m, day })
    }
  }
  return meals
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { goal: true, activityLevel: true, calorieGoal: true, gender: true, age: true, height: true, currentWeight: true, targetWeight: true },
    })

    const goal = user?.goal || "LOSE"
    const calorieGoal = user?.calorieGoal || 2100
    let mealsToCreate: MealInput[] = []

    const apiKey = process.env.OPENAI_API_KEY
    if (apiKey) {
      try {
        const prompt = `Та Монгол хэл дээр 7 хоногийн хоолны төлөвлөгөө үүсгэж өг. Dr. Greger Daily Dozen зарчмаар (жимс, ногоо, буурцаг, бүтэн үр тариа, самар гэх мэт). Монгол хоолны нэршил, орчин үеийн монгол хүний идэж дадалтай (тариан, махтай холимог) тохирно.

Хэрэглэгчийн мэдээлэл: goal=${goal}, activityLevel=${user?.activityLevel || "MODERATE"}, calorieGoal=${calorieGoal}, gender=${user?.gender || "—"}, age=${user?.age || "—"}, height=${user?.height || "—"}cm, currentWeight=${user?.currentWeight || "—"}kg, targetWeight=${user?.targetWeight || "—"}kg.

Гаралт: 7 хоног × 4 идээ (BREAKFAST, SNACK, LUNCH, DINNER). JSON array буцааж өг. Нэг meal: { day: 0-6, mealType: "BREAKFAST"|"SNACK"|"LUNCH"|"DINNER", name: "Монгол нэр", emoji: "🍽️", calories: number, protein: number, carbs: number, fat: number }`

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7,
          }),
        })
        const data = await res.json()
        const content = data?.choices?.[0]?.message?.content || ""
        const jsonMatch = content.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as { day: number; mealType: string; name: string; emoji: string; calories: number; protein: number; carbs: number; fat: number }[]
          if (Array.isArray(parsed) && parsed.length >= 28) {
            mealsToCreate = parsed
              .filter(m => MEAL_TYPES.includes(m.mealType as MealType))
              .map(m => ({ ...m, mealType: m.mealType as MealType }))
          }
        }
      } catch (e) {
        console.error("OpenAI meal plan error:", e)
      }
    }

    if (mealsToCreate.length < 28) {
      mealsToCreate = buildTemplate(goal)
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const mealPlan = await prisma.mealPlan.create({
      data: {
        userId: session.user.id,
        week: 1,
        startDate: today,
        endDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000),
      },
    })

    const dbMeals = mealsToCreate.map(m => {
      const date = new Date(today)
      date.setDate(date.getDate() + (m.day ?? 0))
      date.setHours(0, 0, 0, 0)
      return {
        userId: session.user.id,
        planId: mealPlan.id,
        date,
        mealType: m.mealType,
        name: m.name,
        emoji: m.emoji || "🍽️",
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
      }
    })

    await prisma.meal.deleteMany({
      where: { userId: session.user.id, date: { gte: today }, completed: false },
    })
    await prisma.meal.createMany({ data: dbMeals })

    return NextResponse.json({ success: true, mealsCreated: dbMeals.length })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
