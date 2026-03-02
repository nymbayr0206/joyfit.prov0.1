import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { WalletScreen } from "@/components/screens/WalletScreen"

export default async function WalletPage() {
  const session = await getSession()
  if (!session) return null

  const [wallet, transactions, userBadges, allBadges] = await Promise.all([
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
  ])

  return (
    <WalletScreen
      wallet={wallet}
      transactions={transactions}
      userBadges={userBadges}
      allBadges={allBadges}
    />
  )
}