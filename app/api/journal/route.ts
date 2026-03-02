import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { startOfDay } from "date-fns"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(req.url)
    const dateStr = searchParams.get("date") || new Date().toISOString().split("T")[0]
    const date = startOfDay(new Date(dateStr))
    const entry = await prisma.journalEntry.findUnique({
      where: { userId_date: { userId: session.user.id, date } },
    })
    return NextResponse.json(entry || null)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const date = startOfDay(new Date(body.date || new Date()))
    const entry = await prisma.journalEntry.upsert({
      where: { userId_date: { userId: session.user.id, date } },
      update: body,
      create: { ...body, userId: session.user.id, date },
    })
    return NextResponse.json(entry)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}