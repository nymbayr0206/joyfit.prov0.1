import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

const DAILY_DOZEN_FIELDS = [
  "beans", "berries", "fruits", "cruciferous", "greens",
  "vegetables", "flaxseeds", "nuts", "spices", "grains",
  "beverages", "exercise",
] as const

function calculateStreak(dates: Date[]): number {
  if (!dates.length) return 0
  const sorted = dates
    .map(d => {
      const dt = new Date(d)
      dt.setHours(0, 0, 0, 0)
      return dt.getTime()
    })
    .sort((a, b) => b - a)

  const unique = [...new Set(sorted)]
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayMs = today.getTime()
  const DAY = 86_400_000

  if (unique[0] < todayMs - DAY) return 0

  let streak = 1
  for (let i = 1; i < unique.length; i++) {
    if (unique[i - 1] - unique[i] === DAY) streak++
    else break
  }
  return streak
}

function countDozen(entry: Record<string, unknown>): number {
  return DAILY_DOZEN_FIELDS.reduce((sum, f) => sum + (entry[f] ? 1 : 0), 0)
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const org = await prisma.organization.findUnique({
      where: { id },
      select: {
        id: true, name: true, code: true,
        contactName: true, contactEmail: true, contactPhone: true,
        isActive: true, createdAt: true,
      },
    })
    if (!org) return NextResponse.json({ error: "Олдсонгүй" }, { status: 404 })

    const users = await prisma.user.findMany({
      where: { orgId: id },
      select: { id: true, name: true, phone: true, createdAt: true },
    })

    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const members = await Promise.all(
      users.map(async (user) => {
        const [journalDates, monthJournals, weightLogs, mealPlanCount] = await Promise.all([
          prisma.journalEntry.findMany({
            where: { userId: user.id },
            select: { date: true },
            orderBy: { date: "desc" },
          }),
          prisma.journalEntry.findMany({
            where: { userId: user.id, date: { gte: monthStart } },
          }),
          prisma.weightLog.findMany({
            where: { userId: user.id, status: "APPROVED" },
            select: { weight: true, createdAt: true },
            orderBy: { createdAt: "asc" },
          }),
          prisma.mealPlan.count({ where: { userId: user.id } }),
        ])

        const streakDays = calculateStreak(journalDates.map(j => j.date))
        const lastActive = journalDates.length ? journalDates[0].date : null
        const isActive = lastActive ? new Date(lastActive) >= sevenDaysAgo : false

        const firstWeight = weightLogs.length ? weightLogs[0].weight : null
        const latestWeight = weightLogs.length ? weightLogs[weightLogs.length - 1].weight : null
        const weightChange = firstWeight !== null && latestWeight !== null && weightLogs.length > 1
          ? Math.round((firstWeight - latestWeight) * 10) / 10
          : null

        const dailyDozenAvg = monthJournals.length
          ? Math.round((monthJournals.reduce((s, e) => s + countDozen(e as unknown as Record<string, unknown>), 0) / monthJournals.length) * 10) / 10
          : 0

        return {
          id: user.id,
          name: user.name,
          phone: user.phone,
          streakDays,
          lastActive,
          firstWeight,
          latestWeight,
          weightChange,
          hasMealPlan: mealPlanCount > 0,
          dailyDozenAvg,
          isActive,
          createdAt: user.createdAt,
        }
      })
    )

    members.sort((a, b) => b.streakDays - a.streakDays)

    const totalUsers = members.length
    const activeUsers = members.filter(m => m.isActive).length
    const activePercent = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0
    const avgStreak = totalUsers > 0
      ? Math.round((members.reduce((s, m) => s + m.streakDays, 0) / totalUsers) * 10) / 10
      : 0
    const membersWithWeight = members.filter(m => m.weightChange !== null)
    const avgWeightLoss = membersWithWeight.length
      ? Math.round((membersWithWeight.reduce((s, m) => s + m.weightChange!, 0) / membersWithWeight.length) * 10) / 10
      : 0
    const mealPlanUsage = members.filter(m => m.hasMealPlan).length
    const membersWithDozen = members.filter(m => m.dailyDozenAvg > 0)
    const dailyDozenAvg = membersWithDozen.length
      ? Math.round((membersWithDozen.reduce((s, m) => s + m.dailyDozenAvg, 0) / membersWithDozen.length) * 10) / 10
      : 0

    return NextResponse.json({
      org,
      stats: { totalUsers, activeUsers, activePercent, avgStreak, avgWeightLoss, mealPlanUsage, dailyDozenAvg },
      members,
    })
  } catch (err) {
    console.error("Admin org detail error:", err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
