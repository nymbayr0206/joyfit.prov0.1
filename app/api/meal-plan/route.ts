import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import type { MealType } from "@prisma/client"

const MEAL_TYPES: MealType[] = ["BREAKFAST", "SNACK", "LUNCH", "DINNER"]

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

function buildTemplate(goal: string, days: number = 7): MealInput[] {
  const templates: Record<string, MealInput[]> = {
    LOSE: [
      { day: 0, mealType: "BREAKFAST", name: "Овьёосны будаа, гадил, маалингын үр", emoji: "🥣", calories: 350, protein: 12, carbs: 55, fat: 7 },
      { day: 0, mealType: "SNACK", name: "Алим, самар, чацаргана", emoji: "🍎", calories: 200, protein: 5, carbs: 25, fat: 9 },
      { day: 0, mealType: "LUNCH", name: "Тахианы цээж, хар буурцаг, будаа", emoji: "🍗", calories: 480, protein: 42, carbs: 55, fat: 9 },
      { day: 0, mealType: "DINNER", name: "Загас, байцаа, улаан лооль", emoji: "🐟", calories: 420, protein: 38, carbs: 28, fat: 14 },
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
  for (let day = 0; day < days; day++) {
    for (const m of base) {
      // Slightly vary calories day by day for template fallback
      const variance = (day % 3 - 1) * 20
      meals.push({ ...m, day, calories: m.calories + variance })
    }
  }
  return meals
}

async function generateWithClaude(user: {
  goal: string | null
  activityLevel: string | null
  calorieGoal: number | null
  gender: string | null
  age: number | null
  height: number | null
  currentWeight: number | null
  targetWeight: number | null
  foodRestrictions: string | null
}, days: number = 7): Promise<MealInput[] | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  const goal = user.goal || "LOSE"
  const calorieGoal = user.calorieGoal || 2100
  const restrictions = user.foodRestrictions || "байхгүй"

  const planLabel = days === 30 ? "30 хоногийн хоолны төлөвлөгөө" : "7 хоногийн хоолны төлөвлөгөө"

  const prompt = `Монгол хэрэглэгчид зориулсан ${planLabel} үүсгэ.
Зорилго: ${goal === "LOSE" ? "жин хасах" : goal === "GAIN" ? "масс нэмэх" : "эрүүл байх"}
Жин: ${user.currentWeight || "?"}кг, Өндөр: ${user.height || "?"}см
Зорилтот жин: ${user.targetWeight || "?"}кг
Нас: ${user.age || "?"}
Өдрийн калорийн зорилт: ${calorieGoal} ккал
Хязгаарлалт/Харшил: ${restrictions}

Монгол болон Азийн хоолыг голчлон ашигла (цагаан будаа, гурил, хонины мах, тахиа, загас, хар буурцаг, монгол бяслаг, өрөм, тараг гэх мэт).
Өдөр тутмын нийт калори ${calorieGoal}-д ойрхон байх ёстой.
Хоол бүрийг өөр нэртэй, олон янз байлга.

JSON форматаар буцаа (зөвхөн JSON, тайлбар хэрэггүй):
{
  "days": [
    {
      "day": 1,
      "meals": [
        {
          "mealType": "BREAKFAST",
          "name": "хоолны нэр монголоор",
          "calories": 350,
          "protein": 12,
          "carbs": 45,
          "fat": 8,
          "emoji": "🥣"
        }
      ]
    }
  ]
}

${days} өдөр, өдөр тус бүрт 4 идээ (BREAKFAST, SNACK, LUNCH, DINNER) байх ёстой. 1-р өдрөөс ${days}-р өдөр хүртэл бүгдийг оруул.`

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: days === 30 ? 16000 : 4096,
        messages: [{ role: "user", content: prompt }],
      }),
    })

    if (!res.ok) {
      console.error("Claude API error:", res.status, await res.text())
      return null
    }

    const data = await res.json()
    const content = data?.content?.[0]?.text || ""

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0])
    if (!parsed?.days || !Array.isArray(parsed.days)) return null

    const meals: MealInput[] = []
    for (const dayObj of parsed.days) {
      const dayIndex = (dayObj.day || 1) - 1
      for (const meal of dayObj.meals || []) {
        if (!MEAL_TYPES.includes(meal.mealType as MealType)) continue
        meals.push({
          day: dayIndex,
          mealType: meal.mealType as MealType,
          name: meal.name || "Хоол",
          emoji: meal.emoji || "🍽️",
          calories: Number(meal.calories) || 400,
          protein: Number(meal.protein) || 20,
          carbs: Number(meal.carbs) || 45,
          fat: Number(meal.fat) || 10,
        })
      }
    }

    const minMeals = days * 4
    return meals.length >= minMeals ? meals : null
  } catch (e) {
    console.error("Claude meal plan error:", e)
    return null
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        goal: true,
        activityLevel: true,
        calorieGoal: true,
        gender: true,
        age: true,
        height: true,
        currentWeight: true,
        targetWeight: true,
        foodRestrictions: true,
        subscriptionStatus: true,
      },
    })

    const goal = user?.goal || "LOSE"
    const isActive = user?.subscriptionStatus === "ACTIVE"
    const planDays = isActive ? 30 : 7

    // Try Claude API first, fallback to template
    let mealsToCreate = await generateWithClaude({
      goal,
      activityLevel: user?.activityLevel || "MODERATE",
      calorieGoal: user?.calorieGoal || 2100,
      gender: user?.gender || null,
      age: user?.age || null,
      height: user?.height || null,
      currentWeight: user?.currentWeight || null,
      targetWeight: user?.targetWeight || null,
      foodRestrictions: user?.foodRestrictions || null,
    }, planDays)

    if (!mealsToCreate || mealsToCreate.length < planDays * 4) {
      mealsToCreate = buildTemplate(goal, planDays)
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const mealPlan = await prisma.mealPlan.create({
      data: {
        userId: session.user.id,
        week: 1,
        startDate: today,
        endDate: new Date(today.getTime() + (planDays - 1) * 24 * 60 * 60 * 1000),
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
        dayNumber: (m.day ?? 0) + 1,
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

    return NextResponse.json({ success: true, mealsCreated: dbMeals.length, aiGenerated: mealsToCreate !== null, planDays })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
