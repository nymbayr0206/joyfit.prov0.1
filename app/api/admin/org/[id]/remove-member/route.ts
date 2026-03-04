import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { id: orgId } = await params
    const { userId } = await req.json()

    if (!userId) {
      return NextResponse.json({ error: "userId шаардлагатай" }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: userId, orgId },
      data: { orgId: null },
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 })
  }
}
