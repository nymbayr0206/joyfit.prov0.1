import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const meal = await prisma.meal.findUnique({ where: { id: params.id } })
    if (!meal || meal.userId !== session.user.id) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const updated = await prisma.meal.update({
      where: { id: params.id },
      data: { completed: body.completed, completedAt: body.completed ? new Date() : null },
    })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}