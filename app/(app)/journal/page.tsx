import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { JournalScreen } from "@/components/screens/JournalScreen"
import { startOfDay } from "date-fns"

export default async function JournalPage() {
  const session = await getSession()
  if (!session) return null

  const today = startOfDay(new Date())
  const entry = await prisma.journalEntry.findUnique({
    where: { userId_date: { userId: session.user.id, date: today } },
  })

  return <JournalScreen initialEntry={entry} />
}