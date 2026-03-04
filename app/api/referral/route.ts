import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'JOY-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export async function GET() {
  try {
    const session = await requireAuth()
    const userId = session.user.id

    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: { referralCode: true },
    })

    // Auto-generate referral code for existing users who don't have one yet
    if (!user?.referralCode) {
      let code = generateReferralCode()
      for (let attempt = 0; attempt < 10; attempt++) {
        const exists = await prisma.user.findUnique({ where: { referralCode: code } })
        if (!exists) break
        code = generateReferralCode()
      }
      user = await prisma.user.update({
        where: { id: userId },
        data: { referralCode: code },
        select: { referralCode: true },
      })
    }

    const referrals = await prisma.referral.findMany({
      where: { referrerId: userId },
      include: { referred: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    })

    const pendingCount = referrals.filter(r => r.status === "PENDING").length
    const completedCount = referrals.filter(r => r.status === "COMPLETED").length
    const totalEarned = completedCount * 10000

    return NextResponse.json({
      code: user?.referralCode || null,
      referrals: referrals.map(r => ({
        name: r.referred?.name || "—",
        status: r.status,
        createdAt: r.createdAt,
        paidAt: r.paidAt,
      })),
      pendingCount,
      completedCount,
      totalEarned,
    })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
