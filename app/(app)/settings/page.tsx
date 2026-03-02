import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { SettingsScreen } from "@/components/screens/SettingsScreen"

export default async function SettingsPage() {
  const session = await getSession()
  if (!session) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true, phone: true, gender: true, age: true,
      height: true, currentWeight: true, targetWeight: true,
      goal: true, activityLevel: true, calorieGoal: true, role: true,
    },
  })

  return <SettingsScreen user={user} />
}