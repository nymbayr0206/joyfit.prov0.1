// app/api/meals/route.ts
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { startOfDay, endOfDay } from "date-fns"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const dateStr = searchParams.get("date") || new Date().toISOString().split("T")[0]
    const date = new Date(dateStr)
    const meals = await prisma.meal.findMany({
      where: { userId: session.user.id, date: { gte: startOfDay(date), lte: endOfDay(date) } },
      orderBy: { date: "asc" },
    })
    return NextResponse.json(meals)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const schema = z.object({
      date: z.string(),
      mealType: z.enum(["BREAKFAST", "SNACK", "LUNCH", "DINNER"]),
      name: z.string().min(1),
      emoji: z.string().optional(),
      calories: z.number().int().positive(),
      protein: z.number().nonnegative(),
      carbs: z.number().nonnegative(),
      fat: z.number().nonnegative(),
    })
    const data = schema.parse(body)
    const meal = await prisma.meal.create({
      data: { ...data, userId: session.user.id, date: new Date(data.date) },
    })
    return NextResponse.json(meal, { status: 201 })
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: err.errors }, { status: 400 })
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
