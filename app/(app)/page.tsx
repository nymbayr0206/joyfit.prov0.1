import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { HomeScreen } from "@/components/screens/HomeScreen"
import { startOfDay, endOfDay, subDays, differenceInCalendarDays } from "date-fns"

/** Count consecutive days (including today) where the user has a journal entry. */
function calculateStreak(entries: { date: Date }[]): number {
  if (entries.length === 0) return 0

  const today = startOfDay(new Date())
  // Sort descending
  const sorted = [...entries].sort((a, b) => b.date.getTime() - a.date.getTime())

  // If the most recent entry is older than yesterday, streak is broken
  const mostRecent = startOfDay(sorted[0].date)
  const diffFromToday = differenceInCalendarDays(today, mostRecent)
  if (diffFromToday > 1) return 0

  let streak = 1
  let prev = mostRecent
  for (let i = 1; i < sorted.length; i++) {
    const cur = startOfDay(sorted[i].date)
    const gap = differenceInCalendarDays(prev, cur)
    if (gap === 1) {
      streak++
      prev = cur
    } else if (gap === 0) {
      continue // same day duplicate
    } else {
      break // gap in streak
    }
  }
  return streak
}

export default async function HomePage() {
  const session = await getSession()
  if (!session) return null

  const today = new Date()

  const [user, meals, waterLog, journalEntries, earliestMeal] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        calorieGoal: true,
        targetWeight: true,
        currentWeight: true,
        wallet: true,
        trialEndsAt: true,
        subscriptionStatus: true,
      },
    }),
    prisma.meal.findMany({
      where: { userId: session.user.id, date: { gte: startOfDay(today), lte: endOfDay(today) } },
      orderBy: { date: "asc" },
    }),
    prisma.waterLog.findUnique({
      where: { userId_date: { userId: session.user.id, date: startOfDay(today) } },
    }),
    // Last 60 days of journal entries to calculate streak
    prisma.journalEntry.findMany({
      where: {
        userId: session.user.id,
        date: { gte: subDays(today, 60) },
      },
      select: { date: true },
      orderBy: { date: "desc" },
    }),
    // Earliest meal within last 35 days = plan start date
    prisma.meal.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: new Date(today.getTime() - 35 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { date: "asc" },
      select: { date: true },
    }),
  ])

  const completedMeals = meals.filter(m => m.completed)
  const totalCals = meals.reduce((s, m) => s + m.calories, 0)
  const completedCals = completedMeals.reduce((s, m) => s + m.calories, 0)
  const progress = totalCals > 0 ? Math.round((completedCals / (user?.calorieGoal || 2100)) * 100) : 0

  const streakDays = calculateStreak(journalEntries)
  const planStartDate = earliestMeal?.date?.toISOString() ?? null

  return (
    <HomeScreen
      user={user}
      meals={meals}
      waterCups={waterLog?.cups || 0}
      progress={progress}
      completedCals={completedCals}
      totalCals={user?.calorieGoal || 2100}
      walletBalance={user?.wallet?.balance || 0}
      trialEndsAt={user?.trialEndsAt?.toISOString() ?? null}
      subscriptionStatus={user?.subscriptionStatus ?? "TRIAL"}
      streakDays={streakDays}
      planStartDate={planStartDate}
    />
  )
}
