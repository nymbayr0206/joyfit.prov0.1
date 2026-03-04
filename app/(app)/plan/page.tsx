import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PlanScreen } from "@/components/screens/PlanScreen"

export default async function PlanPage() {
  const session = await getSession()
  if (!session) return null

  const today = new Date()

  // ── 1. Fetch user subscription status ─────────────────────────────────────
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { subscriptionStatus: true },
  })

  const subscriptionStatus = user?.subscriptionStatus ?? "TRIAL"
  const planDays = subscriptionStatus === "ACTIVE" ? 30 : 7

  // ── 2. Find plan start (earliest meal within last 35 days) ─────────────────
  const windowStart = new Date(today)
  windowStart.setDate(windowStart.getDate() - 35)
  windowStart.setHours(0, 0, 0, 0)

  const earliestMeal = await prisma.meal.findFirst({
    where: {
      userId: session.user.id,
      date: { gte: windowStart },
    },
    orderBy: { date: "asc" },
    select: { date: true },
  })

  // Plan start is midnight UTC on the day the plan began
  const planStart = earliestMeal?.date ? new Date(earliestMeal.date) : new Date(today)
  planStart.setHours(0, 0, 0, 0)
  const planStartMs = planStart.getTime()

  const planStartDate = planStart.toISOString()

  // ── 3. Fetch ALL meals for the plan duration ───────────────────────────────
  const planEnd = new Date(planStart)
  planEnd.setDate(planEnd.getDate() + planDays + 1) // +1 buffer

  const rawMeals = await prisma.meal.findMany({
    where: {
      userId: session.user.id,
      date: { gte: planStart, lt: planEnd },
    },
    orderBy: [{ date: "asc" }, { mealType: "asc" }],
  })

  // ── 4. Compute dayNumber server-side (no timezone issues) ─────────────────
  // dayNumber = 1-indexed offset from plan start, clamped to 1–planDays.
  // We compute it from the stored date rather than relying on the DB column
  // (which may not have been migrated yet).
  const allMeals = rawMeals.map(m => {
    const mealDayMs = new Date(m.date).setHours(0, 0, 0, 0)
    const dayNumber = Math.max(1, Math.floor((mealDayMs - planStartMs) / 86400000) + 1)
    return { ...m, dayNumber }
  })

  // ── 5. Debug logging ───────────────────────────────────────────────────────
  console.log(
    `[PlanPage] userId=${session.user.id}`,
    `subscriptionStatus=${subscriptionStatus}`,
    `planDays=${planDays}`,
    `planStartDate=${planStartDate}`,
    `rawMealsCount=${rawMeals.length}`,
    `dayNumbers=${[...new Set(allMeals.map(m => m.dayNumber))].sort((a,b)=>a-b).join(",")}`,
  )

  return (
    <PlanScreen
      initialMeals={allMeals}
      subscriptionStatus={subscriptionStatus}
      planDays={planDays}
      planStartDate={planStartDate}
    />
  )
}
