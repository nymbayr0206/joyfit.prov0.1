import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const rewards = await prisma.weeklyReward.findMany({
    where: { userId: session.user.id },
    orderBy: { weekStart: "desc" },
    take: 8,
  })

  return NextResponse.json(rewards)
}
