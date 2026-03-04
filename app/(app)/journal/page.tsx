import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { JournalScreen } from "@/components/screens/JournalScreen"
import { startOfDay } from "date-fns"

export default async function JournalPage() {
  const session = await getSession()
  if (!session) return null

  const today = startOfDay(new Date())

  const [entry, recentWeights] = await Promise.all([
    prisma.journalEntry.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    }),
    prisma.weightLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, weight: true, createdAt: true },
    }),
  ])

  return (
    <JournalScreen
      initialEntry={entry}
      recentWeights={recentWeights.map(w => ({
        id: w.id,
        weight: w.weight,
        createdAt: w.createdAt.toISOString(),
      }))}
    />
  )
}
