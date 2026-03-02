import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { HomeScreen } from "@/components/screens/HomeScreen"
import { startOfDay, endOfDay } from "date-fns"

export default async function HomePage() {
  const session = await getSession()
  if (!session) return null

  const today = new Date()

  const [user, meals, waterLog, weightLogs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, calorieGoal: true, targetWeight: true, currentWeight: true, wallet: true },
    }),
    prisma.meal.findMany({
      where: { userId: session.user.id, date: { gte: startOfDay(today), lte: endOfDay(today) } },
      orderBy: { date: "asc" },
    }),
    prisma.waterLog.findUnique({
      where: { userId_date: { userId: session.user.id, date: startOfDay(today) } },
    }),
    prisma.weightLog.findMany({
      where: { userId: session.user.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
  ])

  const completedMeals = meals.filter(m => m.completed)
  const totalCals = meals.reduce((s, m) => s + m.calories, 0)
  const completedCals = completedMeals.reduce((s, m) => s + m.calories, 0)
  const progress = totalCals > 0 ? Math.round(completedCals / (user?.calorieGoal || 2100) * 100) : 0

  return (
    <HomeScreen
      user={user}
      meals={meals}
      waterCups={waterLog?.cups || 0}
      progress={progress}
      completedCals={completedCals}
      totalCals={user?.calorieGoal || 2100}
      walletBalance={user?.wallet?.balance || 0}
    />
  )
}