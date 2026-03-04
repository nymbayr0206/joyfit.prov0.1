import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

interface MealSummary {
  name: string
  emoji?: string
  calories?: number
}

// ── GET /api/recipes/shopping-list?weekNumber=1&planStart=2026-03-04 ─────────
// Fetches meals for the given week from the DB, then asks Claude for ingredients.
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const weekNumber = Math.max(1, Math.min(4, parseInt(req.nextUrl.searchParams.get("weekNumber") || "1")))
    const planStartParam = req.nextUrl.searchParams.get("planStart") || ""

    // Determine plan start date
    let planStart: Date
    if (planStartParam) {
      planStart = new Date(planStartParam)
    } else {
      // Fall back: find earliest meal within the last 35 days
      const windowStart = new Date()
      windowStart.setDate(windowStart.getDate() - 35)
      windowStart.setHours(0, 0, 0, 0)
      const firstMeal = await prisma.meal.findFirst({
        where: { userId: session.user.id, date: { gte: windowStart } },
        orderBy: { date: "asc" },
        select: { date: true },
      })
      planStart = firstMeal ? new Date(firstMeal.date) : new Date()
    }
    planStart.setHours(0, 0, 0, 0)

    // Calculate date range for the requested week
    const dayOffset = (weekNumber - 1) * 7
    const rangeStart = new Date(planStart)
    rangeStart.setDate(rangeStart.getDate() + dayOffset)
    rangeStart.setHours(0, 0, 0, 0)
    const rangeEnd = new Date(rangeStart)
    rangeEnd.setDate(rangeEnd.getDate() + 7)
    rangeEnd.setHours(0, 0, 0, 0)

    // Fetch meals in that week from DB
    const meals = await prisma.meal.findMany({
      where: {
        userId: session.user.id,
        date: { gte: rangeStart, lt: rangeEnd },
      },
      select: { name: true, emoji: true, calories: true },
    })

    if (meals.length === 0) {
      return NextResponse.json({ ingredients: buildFallbackList() })
    }

    // Ask Claude to aggregate ingredients
    const ingredients = await generateIngredients(meals)
    return NextResponse.json({ ingredients })
  } catch (err) {
    console.error("Shopping list GET error:", err)
    return NextResponse.json({ ingredients: buildFallbackList() })
  }
}

// ── POST /api/recipes/shopping-list  (original — meal names passed in body) ──
export async function POST(req: NextRequest) {
  try {
    await requireAuth()
    const { meals }: { meals: MealSummary[] } = await req.json()

    if (!meals || meals.length === 0) {
      return NextResponse.json({ ingredients: [] })
    }

    const ingredients = await generateIngredients(meals)
    return NextResponse.json({ ingredients })
  } catch (err) {
    console.error("Shopping list error:", err)
    return NextResponse.json({ ingredients: buildFallbackList() })
  }
}

// ── Shared helper: call Claude, fall back to template ─────────────────────────
async function generateIngredients(meals: MealSummary[]) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return buildFallbackList()

  const mealList = meals.map(m => m.name).join(", ")

  const prompt = `Дараах монгол хоолнуудад зориулсан долоо хоногийн хэрэгцээт орц материалын нэгдсэн жагсаалт гаргаж өг:
${mealList}

Орцуудыг нэгтгэж, нийт хэмжээг тооцоол. Орц тус бүрийн категорийг тодорхойл.

JSON форматаар хариул (зөвхөн JSON):
{
  "ingredients": [
    {
      "name": "орцны нэр монголоор",
      "totalAmount": 500,
      "unit": "г",
      "category": "мах"
    }
  ]
}

category нь дараахаас нэгийг сонго: "мах", "ногоо", "тариалан", "сүүн бүтээгдэхүүн", "жимс", "ундаа", "бусад"
unit нь: "г", "мл", "ш", "кг", "л" гэх мэтийг ашигла.
Давхардсан орцуудыг нэгтгэж, нийт хэмжээг нь харуул.
Дор хаяж 15-20 орц оруул.`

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
        max_tokens: 2048,
        messages: [{ role: "user", content: prompt }],
      }),
    })

    if (!res.ok) return buildFallbackList()

    const data = await res.json()
    const content = data?.content?.[0]?.text || ""
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return buildFallbackList()

    const parsed = JSON.parse(jsonMatch[0])
    return parsed.ingredients?.length ? parsed.ingredients : buildFallbackList()
  } catch {
    return buildFallbackList()
  }
}

function buildFallbackList() {
  return [
    { name: "Цагаан будаа", totalAmount: 1400, unit: "г", category: "тариалан" },
    { name: "Тахианы цээж", totalAmount: 700, unit: "г", category: "мах" },
    { name: "Хонины мах", totalAmount: 400, unit: "г", category: "мах" },
    { name: "Байцаа", totalAmount: 500, unit: "г", category: "ногоо" },
    { name: "Лук", totalAmount: 300, unit: "г", category: "ногоо" },
    { name: "Улаан лооль", totalAmount: 400, unit: "г", category: "ногоо" },
    { name: "Тахианы өндөг", totalAmount: 14, unit: "ш", category: "сүүн бүтээгдэхүүн" },
    { name: "Тараг", totalAmount: 500, unit: "г", category: "сүүн бүтээгдэхүүн" },
    { name: "Самар", totalAmount: 200, unit: "г", category: "бусад" },
    { name: "Алим", totalAmount: 7, unit: "ш", category: "жимс" },
    { name: "Гадил жимс", totalAmount: 7, unit: "ш", category: "жимс" },
    { name: "Загас (тоорой)", totalAmount: 500, unit: "г", category: "мах" },
    { name: "Хар буурцаг", totalAmount: 400, unit: "г", category: "тариалан" },
    { name: "Овьёос", totalAmount: 350, unit: "г", category: "тариалан" },
    { name: "Маалингын үр", totalAmount: 100, unit: "г", category: "бусад" },
    { name: "Ус", totalAmount: 14, unit: "л", category: "ундаа" },
    { name: "Часнок", totalAmount: 2, unit: "ш", category: "ногоо" },
    { name: "Давс", totalAmount: 1, unit: "ш", category: "бусад" },
  ]
}
