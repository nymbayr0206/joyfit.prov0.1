import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { WalletScreen } from "@/components/screens/WalletScreen"

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'JOY-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export default async function WalletPage() {
  const session = await getSession()
  if (!session) return null

  const [wallet, transactions, userBadges, allBadges, user, referrals] = await Promise.all([
    prisma.wallet.findUnique({ where: { userId: session.user.id } }),
    prisma.walletTransaction.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
    }),
    prisma.badge.findMany(),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { referralCode: true },
    }),
    prisma.referral.findMany({
      where: { referrerId: session.user.id },
      include: { referred: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ])

  // Auto-generate referral code for existing users who don't have one
  let referralCode = user?.referralCode || null
  if (!referralCode) {
    let code = generateReferralCode()
    for (let attempt = 0; attempt < 10; attempt++) {
      const exists = await prisma.user.findUnique({ where: { referralCode: code } })
      if (!exists) break
      code = generateReferralCode()
    }
    await prisma.user.update({
      where: { id: session.user.id },
      data: { referralCode: code },
    })
    referralCode = code
  }

  const pendingCount = referrals.filter(r => r.status === "PENDING").length
  const completedCount = referrals.filter(r => r.status === "COMPLETED").length

  return (
    <WalletScreen
      wallet={wallet}
      transactions={transactions}
      userBadges={userBadges}
      allBadges={allBadges}
      referralCode={referralCode}
      referrals={referrals.map(r => ({
        name: r.referred?.name || "—",
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        paidAt: r.paidAt?.toISOString() || null,
      }))}
      pendingCount={pendingCount}
      completedCount={completedCount}
      totalEarned={completedCount * 10000}
    />
  )
}