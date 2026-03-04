import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ProgressScreen } from "@/components/screens/ProgressScreen"

export default async function ProgressPage() {
  const session = await getSession()
  if (!session) return null

  const [weightLogs, user] = await Promise.all([
    prisma.weightLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { currentWeight: true, targetWeight: true, goal: true, createdAt: true },
    }),
  ])

  return <ProgressScreen weightLogs={weightLogs} user={user} />
}
