import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

function startOfWeekMonday(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d
}

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id
  const weekStart = startOfWeekMonday(new Date())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  const prevLog = await prisma.weightLog.findFirst({
    where: { userId, status: "APPROVED", createdAt: { lt: weekStart } },
    orderBy: { createdAt: "desc" },
  })

  const thisWeekLogs = await prisma.weightLog.findMany({
    where: { userId, status: "APPROVED", createdAt: { gte: weekStart, lte: weekEnd } },
    orderBy: { createdAt: "asc" },
  })

  const startWeight = prevLog?.weight ?? thisWeekLogs[0]?.weight ?? null
  const latestWeight = thisWeekLogs.length > 0 ? thisWeekLogs[thisWeekLogs.length - 1].weight : null

  const weightLoss = startWeight && latestWeight
    ? Math.round((startWeight - latestWeight) * 10) / 10
    : 0

  let potentialReward: string
  let potentialCashback = 0
  if (weightLoss >= 1) { potentialReward = "GOLD"; potentialCashback = 10000 }
  else if (weightLoss >= 0.5) { potentialReward = "SILVER"; potentialCashback = 5000 }
  else if (weightLoss > 0) { potentialReward = "BRONZE"; potentialCashback = 0 }
  else { potentialReward = "NONE"; potentialCashback = 0 }

  const hasSubmittedThisWeek = thisWeekLogs.length > 0
  const now = new Date()
  const sunday = new Date(weekEnd)
  const daysLeft = Math.max(0, Math.ceil((sunday.getTime() - now.getTime()) / 86_400_000))

  return NextResponse.json({
    startWeight,
    latestWeight,
    weightLoss,
    potentialReward,
    potentialCashback,
    hasSubmittedThisWeek,
    daysLeft,
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
  })
}
