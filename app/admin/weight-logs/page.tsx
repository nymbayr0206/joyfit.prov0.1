import { prisma } from "@/lib/prisma"
import { AdminWeightLogsClient } from "./AdminWeightLogsClient"

export default async function AdminWeightLogsPage() {
  const logs = await prisma.weightLog.findMany({
    where: { status: "PENDING" },
    include: { user: { select: { id: true, name: true, phone: true } } },
    orderBy: { createdAt: "desc" },
  })

  const enriched = await Promise.all(
    logs.map(async (log) => {
      // Get previous approved weight for comparison
      const prevLog = await prisma.weightLog.findFirst({
        where: {
          userId: log.userId,
          status: "APPROVED",
          createdAt: { lt: log.createdAt },
          ...(log.isWeeklyCheck ? { isWeeklyCheck: true } : {}),
        },
        orderBy: { createdAt: "desc" },
        select: { weight: true },
      })

      const prevWeight = prevLog?.weight ?? null
      const change = prevWeight !== null ? Math.round((prevWeight - log.weight) * 10) / 10 : null

      // Calculate expected reward for weekly checks
      let expectedReward: string | null = null
      let expectedCashback = 0
      if (log.isWeeklyCheck && change !== null) {
        if (change >= 1) { expectedReward = "GOLD"; expectedCashback = 10000 }
        else if (change >= 0.5) { expectedReward = "SILVER"; expectedCashback = 5000 }
        else if (change > 0) { expectedReward = "BRONZE"; expectedCashback = 0 }
        else { expectedReward = "NONE"; expectedCashback = 0 }
      }

      return {
        ...log,
        prevWeight,
        change,
        expectedReward,
        expectedCashback,
      }
    })
  )

  const pendingCount = enriched.length
  const weeklyCount = enriched.filter(l => l.isWeeklyCheck).length

  return (
    <div className="screen active flex-col">
      <div className="screen-header">
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: "800" }}>⚖️ Жин баталгаажуулалт</h1>
          <p style={{ color: "var(--text-second)", marginTop: "4px" }}>
            {pendingCount} хүлээгдэж буй {weeklyCount > 0 && `· ${weeklyCount} долоо хоногийн`}
          </p>
        </div>
      </div>
      <div className="screen-body">
        <AdminWeightLogsClient logs={enriched} />
      </div>
    </div>
  )
}
