import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function GET() {
  try {
    const session = await requireAuth()
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true, phone: true, name: true, role: true,
        gender: true, age: true, height: true,
        currentWeight: true, targetWeight: true,
        goal: true, activityLevel: true, calorieGoal: true,
        createdAt: true,
        wallet: { select: { balance: true } },
      },
    })
    return NextResponse.json(user)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const allowed = ["name", "age", "height", "currentWeight", "targetWeight", "goal", "activityLevel", "calorieGoal", "foodRestrictions"]
    const update: any = {}
    allowed.forEach(k => { if (body[k] !== undefined) update[k] = body[k] })
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: update,
      select: { id: true, name: true, calorieGoal: true, targetWeight: true },
    })
    return NextResponse.json(user)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}