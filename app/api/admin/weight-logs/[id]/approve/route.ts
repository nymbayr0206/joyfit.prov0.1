import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

function startOfWeekMonday(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  return d
}

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id } = await params
    const log = await prisma.weightLog.findUnique({ where: { id } })
    if (!log || log.status !== "PENDING") {
      return NextResponse.json({ error: "Weight log not found or already processed" }, { status: 400 })
    }

    await prisma.weightLog.update({
      where: { id },
      data: { status: "APPROVED", approvedBy: session.user.id, approvedAt: new Date() },
    })

    const userRecord = await prisma.user.findUnique({
      where: { id: log.userId },
      select: { currentWeight: true },
    })

    await prisma.user.update({
      where: { id: log.userId },
      data: { currentWeight: log.weight },
    })

    let reward = null

    // If this is a weekly check, calculate reward
    if (log.isWeeklyCheck) {
      const prevApproved = await prisma.weightLog.findFirst({
        where: {
          userId: log.userId,
          isWeeklyCheck: true,
          status: "APPROVED",
          id: { not: id },
          createdAt: { lt: log.createdAt },
        },
        orderBy: { createdAt: "desc" },
      })

      // Fall back to user's onboarding weight if no previous weekly check
      const startWeight = prevApproved?.weight ?? userRecord?.currentWeight ?? log.weight
      const endWeight = log.weight
      const weightLoss = Math.round((startWeight - endWeight) * 10) / 10
      console.log(`[WeeklyReward] userId=${log.userId} start=${startWeight} end=${endWeight} loss=${weightLoss}`)

      let rewardType: "GOLD" | "SILVER" | "BRONZE" | "NONE"
      let cashback = 0

      if (weightLoss >= 1) { rewardType = "GOLD"; cashback = 10000 }
      else if (weightLoss >= 0.5) { rewardType = "SILVER"; cashback = 5000 }
      else if (weightLoss > 0) { rewardType = "BRONZE"; cashback = 0 }
      else { rewardType = "NONE"; cashback = 0 }

      // Count previous weekly rewards for weekNumber
      const prevRewardCount = await prisma.weeklyReward.count({
        where: { userId: log.userId },
      })

      const weekStart = startOfWeekMonday(log.createdAt)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)

      await prisma.weeklyReward.upsert({
        where: { userId_weekStart: { userId: log.userId, weekStart } },
        create: {
          userId: log.userId,
          weekNumber: prevRewardCount + 1,
          weekStart,
          weekEnd,
          startWeight,
          endWeight,
          weightLoss,
          rewardType,
          cashback,
          paid: cashback > 0,
          paidAt: cashback > 0 ? new Date() : null,
        },
        update: {
          endWeight,
          weightLoss,
          rewardType,
          cashback,
          paid: cashback > 0,
          paidAt: cashback > 0 ? new Date() : null,
        },
      })

      if (cashback > 0) {
        const wallet = await prisma.wallet.upsert({
          where: { userId: log.userId },
          create: { userId: log.userId, balance: cashback },
          update: { balance: { increment: cashback } },
        })

        await prisma.walletTransaction.create({
          data: {
            userId: log.userId,
            type: "WEEKLY_REWARD",
            amount: cashback,
            status: "COMPLETED",
            description: `${rewardType === "GOLD" ? "🥇" : "🥈"} Долоо хоногийн шагнал — ${weightLoss.toFixed(1)}кг хассан`,
          },
        })

        console.log(`[Cashback] userId=${log.userId} +${cashback}₮ → wallet balance=${wallet.balance}`)
      }

      // Award badge via existing Badge/UserBadge catalog
      const badgeKeyMap: Record<string, string> = {
        GOLD: "gold_week", SILVER: "silver_week", BRONZE: "bronze_week",
      }
      const badgeKey = badgeKeyMap[rewardType]
      if (badgeKey) {
        const badge = await prisma.badge.findUnique({ where: { key: badgeKey } })
        if (badge) {
          await prisma.userBadge.upsert({
            where: { userId_badgeId: { userId: log.userId, badgeId: badge.id } },
            create: { userId: log.userId, badgeId: badge.id },
            update: { awardedAt: new Date() },
          })
        }
      }

      const walletAfter = await prisma.wallet.findUnique({ where: { userId: log.userId } })
      reward = { rewardType, cashback, weightLoss, startWeight, endWeight, walletBalance: walletAfter?.balance ?? 0 }
    }

    return NextResponse.json({ success: true, reward })
  } catch (err) {
    console.error("Weight approve error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
