import { prisma } from "@/lib/prisma"
import { AdminLeaderboardClient } from "./AdminLeaderboardClient"

export default async function AdminLeaderboardPage() {
  const users = await prisma.user.findMany({
    where: { role: "USER" },
    select: {
      id: true,
      name: true,
      phone: true,
      currentWeight: true,
      targetWeight: true,
      _count: { select: { badges: true } },
    },
  })

  const weightLogs = await prisma.weightLog.findMany({
    where: { status: "APPROVED" },
    select: { userId: true, weight: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  })

  const firstWeightByUser = new Map<string, number>()
  const lastWeightByUser = new Map<string, number>()
  for (const log of weightLogs) {
    if (!firstWeightByUser.has(log.userId)) firstWeightByUser.set(log.userId, log.weight)
    lastWeightByUser.set(log.userId, log.weight)
  }

  const ranked = users.map(u => {
    const first = firstWeightByUser.get(u.id) ?? u.currentWeight ?? 0
    const last = lastWeightByUser.get(u.id) ?? u.currentWeight ?? 0
    const lost = first - last
    return {
      ...u,
      weightLost: Math.max(0, lost),
      badgeCount: u._count.badges,
    }
  }).sort((a, b) => b.weightLost - a.weightLost)

  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>Leaderboard</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>Жин хасалт, badge</p>
        </div>
      </div>
      <div className="screen-body">
        <AdminLeaderboardClient ranked={ranked} />
      </div>
    </div>
  )
}
