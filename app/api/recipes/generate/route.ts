import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    await requireAuth()
    const { mealName, calories, protein, carbs, fat, emoji } = await req.json()

    if (!mealName) {
      return NextResponse.json({ error: "mealName required" }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json(getFallbackRecipe(mealName, calories, protein, carbs, fat, emoji))
    }

    const prompt = `Монгол хоол "${mealName}" хийх жор гаргаж өг.
Шим тэжээл: ${calories} ккал, уураг ${protein}г, нүүрс ус ${carbs}г, өөх тос ${fat}г.

JSON форматаар хариул (зөвхөн JSON):
{
  "mealName": "${mealName}",
  "emoji": "${emoji || "🍽️"}",
  "calories": ${calories},
  "protein": ${protein},
  "carbs": ${carbs},
  "fat": ${fat},
  "prepTime": 10,
  "cookTime": 20,
  "servings": 2,
  "ingredients": [
    { "name": "орцны нэр", "amount": "100", "unit": "г", "category": "мах" }
  ],
  "steps": [
    "1. Эхний алхам...",
    "2. Хоёрдох алхам..."
  ],
  "tips": "Амтыг нэмэгдүүлэх зөвлөмж...",
  "dailyDozenCategories": ["Буурцаг", "Ногоо"]
}

ingredients-н category нь дараахаас нэгийг сонго: "мах", "ногоо", "тариалан", "сүүн бүтээгдэхүүн", "жимс", "ундаа", "бусад"
dailyDozenCategories нь дараахаас сонго: Буурцаг, Жимс, Жимсгэнэ, Хоолой ногоо, Навч ногоо, Ногоо, Маалинга, Самар, Ургамал хурц, Бүтэн тариалан, Ус/Ундаа, Дасгал`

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

    if (!res.ok) {
      console.error("Claude recipe API error:", res.status)
      return NextResponse.json(getFallbackRecipe(mealName, calories, protein, carbs, fat, emoji))
    }

    const data = await res.json()
    const content = data?.content?.[0]?.text || ""
    const jsonMatch = content.match(/\{[\s\S]*\}/)

    if (!jsonMatch) {
      return NextResponse.json(getFallbackRecipe(mealName, calories, protein, carbs, fat, emoji))
    }

    const recipe = JSON.parse(jsonMatch[0])
    return NextResponse.json(recipe)
  } catch (err) {
    console.error("Recipe generation error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

function getFallbackRecipe(mealName: string, calories: number, protein: number, carbs: number, fat: number, emoji: string) {
  return {
    mealName,
    emoji: emoji || "🍽️",
    calories,
    protein,
    carbs,
    fat,
    prepTime: 10,
    cookTime: 20,
    servings: 2,
    ingredients: [
      { name: "Үндсэн орц", amount: "200", unit: "г", category: "бусад" },
      { name: "Ус", amount: "200", unit: "мл", category: "ундаа" },
      { name: "Давс", amount: "½", unit: "ш", category: "бусад" },
    ],
    steps: [
      "1. Орцуудыг бэлтгэж, угаана.",
      "2. Хоолыг хийнэ.",
      "3. Амтыг тохируулна.",
      "4. Дулааханд аягална.",
    ],
    tips: "Дотоод амтыг нэмэгдүүлэхийн тулд орцуудыг свежаар ашиглана уу.",
    dailyDozenCategories: [],
  }
}
