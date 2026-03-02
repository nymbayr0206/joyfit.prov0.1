import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PlanScreen } from "@/components/screens/PlanScreen"
import { startOfDay, endOfDay } from "date-fns"

export default async function PlanPage() {
  const session = await getSession()
  if (!session) return null

  const today = new Date()
  const meals = await prisma.meal.findMany({
    where: { userId: session.user.id, date: { gte: startOfDay(today), lte: endOfDay(today) } },
    orderBy: { date: "asc" },
  })

  return <PlanScreen initialMeals={meals} />
}