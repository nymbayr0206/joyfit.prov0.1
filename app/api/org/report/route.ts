import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { subDays, startOfDay, differenceInCalendarDays } from "date-fns"

function calculateStreak(entries: { date: Date }[]): number {
  if (entries.length === 0) return 0
  const today = startOfDay(new Date())
  const sorted = [...entries].sort((a, b) => b.date.getTime() - a.date.getTime())
  const mostRecent = startOfDay(sorted[0].date)
  if (differenceInCalendarDays(today, mostRecent) > 1) return 0
  let streak = 1
  let prev = mostRecent
  for (let i = 1; i < sorted.length; i++) {
    const cur = startOfDay(sorted[i].date)
    const gap = differenceInCalendarDays(prev, cur)
    if (gap === 1) { streak++; prev = cur }
    else if (gap === 0) continue
    else break
  }
  return streak
}

export async function GET() {
  try {
    const session = await requireAuth()
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { orgId: true },
    })
    if (!user?.orgId) {
      return NextResponse.json({ error: "Байгууллагад бүртгэлгүй" }, { status: 403 })
    }

    const org = await prisma.organization.findUnique({
      where: { id: user.orgId },
      select: { id: true, name: true, code: true, logoUrl: true },
    })
    if (!org) {
      return NextResponse.json({ error: "Байгууллага олдсонгүй" }, { status: 404 })
    }

    const now = new Date()
    const sevenDaysAgo = subDays(now, 7)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const orgUsers = await prisma.user.findMany({
      where: { orgId: org.id },
      select: {
        id: true,
        name: true,
        currentWeight: true,
        journalEntries: {
          where: { date: { gte: subDays(now, 60) } },
          select: { date: true, beans: true, berries: true, fruits: true, cruciferous: true, greens: true, vegetables: true, flaxseeds: true, nuts: true, spices: true, grains: true, beverages: true, exercise: true },
          orderBy: { date: "desc" },
        },
        weightLogs: {
          select: { weight: true, createdAt: true },
          orderBy: { createdAt: "asc" },
        },
        mealPlans: {
          select: { id: true },
          take: 1,
        },
      },
    })

    const totalUsers = orgUsers.length

    // Active = has journal entry in last 7 days
    const activeUsers = orgUsers.filter(u =>
      u.journalEntries.some(j => j.date >= sevenDaysAgo)
    ).length

    // Average streak
    const streaks = orgUsers.map(u => calculateStreak(u.journalEntries))
    const avgStreak = totalUsers > 0 ? streaks.reduce((a, b) => a + b, 0) / totalUsers : 0

    // Average weight loss
    const weightChanges = orgUsers
      .filter(u => u.weightLogs.length >= 2)
      .map(u => {
        const first = u.weightLogs[0].weight
        const last = u.weightLogs[u.weightLogs.length - 1].weight
        return last - first
      })
    const avgWeightLoss = weightChanges.length > 0
      ? weightChanges.reduce((a, b) => a + b, 0) / weightChanges.length
      : 0

    // Meal plan usage
    const mealPlanUsage = orgUsers.filter(u => u.mealPlans.length > 0).length

    // Daily dozen average this month
    const dozenFields = ["beans", "berries", "fruits", "cruciferous", "greens", "vegetables", "flaxseeds", "nuts", "spices", "grains", "beverages", "exercise"] as const
    let dozenSum = 0
    let dozenCount = 0
    for (const u of orgUsers) {
      const thisMonth = u.journalEntries.filter(j => j.date >= monthStart)
      for (const j of thisMonth) {
        const score = dozenFields.reduce((s, f) => s + (j[f] ? 1 : 0), 0)
        dozenSum += score
        dozenCount++
      }
    }
    const dailyDozenAvg = dozenCount > 0 ? dozenSum / dozenCount : 0

    // Members list (public-safe)
    const members = orgUsers.map(u => {
      const streak = calculateStreak(u.journalEntries)
      const lastJournal = u.journalEntries[0]?.date || null
      const wl = u.weightLogs
      const weightLoss = wl.length >= 2 ? wl[wl.length - 1].weight - wl[0].weight : 0
      return {
        name: u.name || "—",
        streakDays: streak,
        lastActive: lastJournal,
        weightLoss: Math.round(weightLoss * 10) / 10,
        hasMealPlan: u.mealPlans.length > 0,
      }
    }).sort((a, b) => b.streakDays - a.streakDays)

    // Save report
    await prisma.orgReport.upsert({
      where: { id: `${org.id}-${now.getFullYear()}-${now.getMonth() + 1}` },
      create: {
        id: `${org.id}-${now.getFullYear()}-${now.getMonth() + 1}`,
        orgId: org.id,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        totalUsers,
        activeUsers,
        avgStreak: Math.round(avgStreak * 10) / 10,
        avgWeightLoss: Math.round(avgWeightLoss * 10) / 10,
        mealPlanUsage,
        dailyDozenAvg: Math.round(dailyDozenAvg * 10) / 10,
      },
      update: {
        totalUsers,
        activeUsers,
        avgStreak: Math.round(avgStreak * 10) / 10,
        avgWeightLoss: Math.round(avgWeightLoss * 10) / 10,
        mealPlanUsage,
        dailyDozenAvg: Math.round(dailyDozenAvg * 10) / 10,
        generatedAt: now,
      },
    })

    return NextResponse.json({
      org: { name: org.name, code: org.code, logoUrl: org.logoUrl },
      totalUsers,
      activeUsers,
      avgStreak: Math.round(avgStreak * 10) / 10,
      avgWeightLoss: Math.round(avgWeightLoss * 10) / 10,
      mealPlanUsage,
      dailyDozenAvg: Math.round(dailyDozenAvg * 10) / 10,
      members,
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
