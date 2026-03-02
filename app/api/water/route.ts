import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { startOfDay } from "date-fns"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const today = startOfDay(new Date())
    const log = await prisma.waterLog.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    })
    return NextResponse.json(log || { cups: 0 })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { cups } = await req.json()
    const today = startOfDay(new Date())
    const log = await prisma.waterLog.upsert({
      where: { userId_date: { userId: session.user.id, date: today } },
      update: { cups },
      create: { userId: session.user.id, date: today, cups },
    })
    return NextResponse.json(log)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}