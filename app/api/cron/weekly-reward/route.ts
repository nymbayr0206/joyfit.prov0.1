import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

function startOfWeekMonday(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d
}

function endOfWeekSunday(date: Date): Date {
  const start = startOfWeekMonday(date)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return end
}

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret")
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const users = await prisma.user.findMany({
    where: { subscriptionStatus: { in: ["TRIAL", "ACTIVE"] } },
    select: { id: true },
  })

  const weekStart = startOfWeekMonday(new Date())
  const weekEnd = endOfWeekSunday(new Date())

  const results: Array<{ userId: string; rewardType: string; cashback: number; weightLoss: number }> = []
  let totalCashback = 0

  for (const user of users) {
    const existing = await prisma.weeklyReward.findUnique({
      where: { userId_weekStart: { userId: user.id, weekStart } },
    })
    if (existing) continue

    const weekLogs = await prisma.weightLog.findMany({
      where: {
        userId: user.id,
        status: "APPROVED",
        createdAt: { gte: weekStart, lte: weekEnd },
      },
      orderBy: { createdAt: "asc" },
    })

    if (weekLogs.length < 1) {
      await prisma.weeklyReward.create({
        data: {
          userId: user.id, weekStart, weekEnd,
          startWeight: 0, endWeight: 0, weightLoss: 0,
          rewardType: "NONE", cashback: 0, paid: true,
        },
      })
      continue
    }

    const prevLog = await prisma.weightLog.findFirst({
      where: { userId: user.id, status: "APPROVED", createdAt: { lt: weekStart } },
      orderBy: { createdAt: "desc" },
    })

    const startWeight = prevLog?.weight ?? weekLogs[0].weight
    const endWeight = weekLogs[weekLogs.length - 1].weight
    const weightLoss = Math.round((startWeight - endWeight) * 10) / 10

    let rewardType: "GOLD" | "SILVER" | "BRONZE" | "NONE"
    let cashback = 0
    let badgeKey: string | null = null

    if (weightLoss >= 1) {
      rewardType = "GOLD"
      cashback = 10000
      badgeKey = "gold_week"
    } else if (weightLoss >= 0.5) {
      rewardType = "SILVER"
      cashback = 5000
      badgeKey = "silver_week"
    } else if (weightLoss > 0) {
      rewardType = "BRONZE"
      badgeKey = "bronze_week"
    } else {
      rewardType = "NONE"
    }

    await prisma.weeklyReward.create({
      data: {
        userId: user.id, weekStart, weekEnd,
        startWeight, endWeight, weightLoss,
        rewardType, cashback, paid: cashback > 0,
        paidAt: cashback > 0 ? new Date() : null,
      },
    })

    if (cashback > 0) {
      const wallet = await prisma.wallet.upsert({
        where: { userId: user.id },
        create: { userId: user.id, balance: cashback },
        update: { balance: { increment: cashback } },
      })

      await prisma.walletTransaction.create({
        data: {
          userId: user.id,
          type: "WEEKLY_REWARD",
          amount: cashback,
          status: "COMPLETED",
          description: `${rewardType === "GOLD" ? "🥇" : "🥈"} Долоо хоногийн шагнал — ${weightLoss.toFixed(1)}кг хассан`,
        },
      })

      totalCashback += cashback
      void wallet
    }

    if (badgeKey) {
      const badge = await prisma.badge.findUnique({ where: { key: badgeKey } })
      if (badge) {
        await prisma.userBadge.upsert({
          where: { userId_badgeId: { userId: user.id, badgeId: badge.id } },
          create: { userId: user.id, badgeId: badge.id },
          update: { awardedAt: new Date() },
        })
      }
    }

    results.push({ userId: user.id, rewardType, cashback, weightLoss })
  }

  return NextResponse.json({
    success: true,
    processed: results.length,
    totalCashback,
    results,
  })
}
