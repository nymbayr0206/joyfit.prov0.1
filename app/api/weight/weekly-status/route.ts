import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = session.user.id

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true },
  })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const daysSinceReg = Math.floor((Date.now() - new Date(user.createdAt).getTime()) / 86_400_000)
  const canSubmit = daysSinceReg >= 5
  const daysUntilEligible = canSubmit ? 0 : 5 - daysSinceReg

  // Find the most recent weekly check
  const lastWeeklyLog = await prisma.weightLog.findFirst({
    where: { userId, isWeeklyCheck: true },
    orderBy: { createdAt: "desc" },
  })

  // Find the most recent APPROVED weekly check (for reward info)
  const lastApprovedWeekly = await prisma.weightLog.findFirst({
    where: { userId, isWeeklyCheck: true, status: "APPROVED" },
    orderBy: { createdAt: "desc" },
  })

  // Get latest weekly reward
  const latestReward = await prisma.weeklyReward.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })

  // Check 7-day cooldown
  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000)
  const recentWeekly = lastWeeklyLog && lastWeeklyLog.createdAt >= sevenDaysAgo
    ? lastWeeklyLog
    : null

  let nextAllowedDate: string | null = null
  if (recentWeekly) {
    nextAllowedDate = new Date(recentWeekly.createdAt.getTime() + 7 * 86_400_000).toISOString()
  }

  // Determine state: A=waiting, B=can_submit, C=pending_approval, D=approved
  let state: "WAITING" | "CAN_SUBMIT" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED"

  if (!canSubmit) {
    state = "WAITING"
  } else if (recentWeekly && recentWeekly.status === "PENDING") {
    state = "PENDING_APPROVAL"
  } else if (recentWeekly && recentWeekly.status === "APPROVED") {
    state = "APPROVED"
  } else if (recentWeekly && recentWeekly.status === "REJECTED") {
    state = "REJECTED"
  } else {
    state = "CAN_SUBMIT"
  }

  // Get previous approved weight for reward preview
  const prevApprovedWeight = lastApprovedWeekly?.weight ?? null

  return NextResponse.json({
    state,
    daysUntilEligible,
    canSubmit,
    lastWeeklyLog: recentWeekly ? {
      id: recentWeekly.id,
      weight: recentWeekly.weight,
      status: recentWeekly.status,
      createdAt: recentWeekly.createdAt,
    } : null,
    nextAllowedDate,
    prevApprovedWeight,
    latestReward: latestReward ? {
      rewardType: latestReward.rewardType,
      cashback: latestReward.cashback,
      weightLoss: latestReward.weightLoss,
    } : null,
  })
}
