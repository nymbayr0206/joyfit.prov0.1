import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const role = (session.user as { role?: string })?.role
    if (role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase()
    if (!code) return NextResponse.json({ available: false })

    const existing = await prisma.organization.findUnique({ where: { code } })
    return NextResponse.json({ available: !existing })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
